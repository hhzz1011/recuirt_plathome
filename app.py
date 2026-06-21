from flask import Flask, render_template, request
from jobspy import scrape_jobs
import pandas as pd

app = Flask(__name__)

JOB_SITES = ["indeed", "linkedin", "glassdoor"]
JOB_TYPES = [
    ("", "指定なし"),
    ("fulltime", "正社員"),
    ("parttime", "パートタイム"),
    ("contract", "契約"),
    ("internship", "インターンシップ"),
]


@app.route("/", methods=["GET"])
def index():
    return render_template("index.html", job_types=JOB_TYPES)


@app.route("/search", methods=["GET"])
def search():
    keyword = request.args.get("keyword", "").strip()
    location = request.args.get("location", "Tokyo, Japan").strip()
    job_type = request.args.get("job_type", "") or None
    results_wanted = int(request.args.get("results_wanted", 20))
    sites = request.args.getlist("sites") or ["indeed"]

    if not keyword:
        return render_template("index.html", job_types=JOB_TYPES, error="キーワードを入力してください")

    try:
        jobs_df = scrape_jobs(
            site_name=sites,
            search_term=keyword,
            location=location,
            job_type=job_type,
            results_wanted=results_wanted,
            country_indeed="Japan",
        )
    except Exception as e:
        return render_template(
            "index.html",
            job_types=JOB_TYPES,
            error=f"検索中にエラーが発生しました: {str(e)}",
        )

    jobs = []
    if not jobs_df.empty:
        jobs_df = jobs_df.where(pd.notna(jobs_df), None)
        for _, row in jobs_df.iterrows():
            salary = ""
            if row.get("min_amount") and row.get("max_amount"):
                currency = row.get("currency", "")
                salary = f"{currency} {int(row['min_amount']):,} 〜 {int(row['max_amount']):,}"
            elif row.get("min_amount"):
                salary = f"{row.get('currency', '')} {int(row['min_amount']):,}〜"

            jobs.append({
                "title": row.get("title") or "タイトル不明",
                "company": row.get("company") or "",
                "location": row.get("location") or "",
                "site": row.get("site") or "",
                "job_type": row.get("job_type") or "",
                "salary": salary,
                "date_posted": str(row.get("date_posted") or ""),
                "job_url": row.get("job_url") or "#",
                "description": (row.get("description") or "")[:300],
            })

    return render_template(
        "results.html",
        jobs=jobs,
        keyword=keyword,
        location=location,
        job_types=JOB_TYPES,
        selected_job_type=job_type or "",
        selected_sites=sites,
        results_wanted=results_wanted,
        total=len(jobs),
    )


if __name__ == "__main__":
    app.run(debug=True, port=5001)
