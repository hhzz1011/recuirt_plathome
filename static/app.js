(function () {
  const STORAGE_KEY = "jobSearchPreferences";

  function getFields(form) {
    return {
      keyword: form.querySelector('[name="keyword"]'),
      location: form.querySelector('[name="location"]'),
      job_type: form.querySelector('[name="job_type"]'),
      results_wanted: form.querySelector('[name="results_wanted"]'),
      sites: form.querySelectorAll('[name="sites"]'),
    };
  }

  function savePreferences(form) {
    const { keyword, location, job_type, results_wanted, sites } = getFields(form);
    const preferences = {
      keyword: keyword ? keyword.value : "",
      location: location ? location.value : "",
      job_type: job_type ? job_type.value : "",
      results_wanted: results_wanted ? results_wanted.value : "",
      sites: Array.from(sites || [])
        .filter((el) => el.checked)
        .map((el) => el.value),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    return preferences;
  }

  function loadPreferences() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function applyPreferences(form, preferences) {
    if (!preferences) return;
    const { keyword, location, job_type, results_wanted, sites } = getFields(form);
    if (keyword && preferences.keyword) keyword.value = preferences.keyword;
    if (location && preferences.location) location.value = preferences.location;
    if (job_type && preferences.job_type !== undefined) job_type.value = preferences.job_type;
    if (results_wanted && preferences.results_wanted) results_wanted.value = preferences.results_wanted;
    if (sites && sites.length && preferences.sites) {
      sites.forEach((el) => {
        el.checked = preferences.sites.includes(el.value);
      });
    }
  }

  function flashMessage(button, text) {
    const original = button.dataset.originalText || button.textContent;
    button.dataset.originalText = original;
    button.textContent = text;
    button.disabled = true;
    setTimeout(() => {
      button.textContent = original;
      button.disabled = false;
    }, 1200);
  }

  document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector('form[action="/search"]');
    if (!form) return;

    const saveBtn = form.querySelector(".save-preferences-btn");
    if (saveBtn) {
      saveBtn.addEventListener("click", () => {
        savePreferences(form);
        flashMessage(saveBtn, "保存しました ✓");
      });
    }

    // 検索前のトップページなど、まだ何も入力されていない場合のみ保存済みの希望条件を復元する
    const keywordInput = form.querySelector('[name="keyword"]');
    if (keywordInput && !keywordInput.value) {
      applyPreferences(form, loadPreferences());
    }
  });
})();
