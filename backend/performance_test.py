"""Carga HTTP ligera para MOVE+; no necesita dependencias adicionales."""
import argparse, concurrent.futures, json, math, statistics, time, urllib.error, urllib.request

def percentile(values, percent):
    ordered = sorted(values)
    return ordered[max(0, math.ceil(percent / 100 * len(ordered)) - 1)] if ordered else 0.0

def request_once(url, timeout, token):
    headers = {"Accept": "application/json"}
    if token: headers["Authorization"] = f"Bearer {token}"
    started = time.perf_counter()
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=timeout) as response:
            response.read(); return response.status, (time.perf_counter() - started) * 1000
    except urllib.error.HTTPError as error:
        error.read(); return error.code, (time.perf_counter() - started) * 1000
    except Exception:
        return 0, (time.perf_counter() - started) * 1000

def main():
    p = argparse.ArgumentParser(description="Mide latencia, errores y throughput de endpoints GET.")
    p.add_argument("--base-url", default="http://127.0.0.1:8000"); p.add_argument("--requests", type=int, default=100)
    p.add_argument("--concurrency", type=int, default=10); p.add_argument("--timeout", type=float, default=10); p.add_argument("--token")
    p.add_argument("--p95-limit-ms", type=float, default=500); p.add_argument("--max-error-rate", type=float, default=.01)
    p.add_argument("--output", default="performance-results.json"); p.add_argument("--endpoints", nargs="+", default=["/api/temas/", "/api/tarjetas/"])
    a = p.parse_args(); jobs = [a.base_url.rstrip("/") + a.endpoints[i % len(a.endpoints)] for i in range(a.requests)]
    started = time.perf_counter()
    with concurrent.futures.ThreadPoolExecutor(max_workers=a.concurrency) as pool:
        results = list(pool.map(lambda url: request_once(url, a.timeout, a.token), jobs))
    elapsed = time.perf_counter() - started; latencies = [x[1] for x in results]
    successes = sum(1 for code, _ in results if 200 <= code < 400); error_rate = (len(results)-successes)/len(results)
    report = {"base_url":a.base_url,"endpoints":a.endpoints,"requests":len(results),"concurrency":a.concurrency,"successes":successes,"failures":len(results)-successes,"error_rate":round(error_rate,4),"requests_per_second":round(len(results)/elapsed,2),"latency_ms":{"min":round(min(latencies),2),"mean":round(statistics.fmean(latencies),2),"p50":round(percentile(latencies,50),2),"p95":round(percentile(latencies,95),2),"p99":round(percentile(latencies,99),2),"max":round(max(latencies),2)},"status_codes":{str(code):sum(1 for x in results if x[0]==code) for code in sorted({x[0] for x in results})},"thresholds":{"p95_limit_ms":a.p95_limit_ms,"max_error_rate":a.max_error_rate}}
    report["passed"] = report["latency_ms"]["p95"] <= a.p95_limit_ms and error_rate <= a.max_error_rate
    with open(a.output,"w",encoding="utf-8") as f: json.dump(report,f,ensure_ascii=False,indent=2)
    print(json.dumps(report,ensure_ascii=False,indent=2)); raise SystemExit(0 if report["passed"] else 1)

if __name__ == "__main__": main()
