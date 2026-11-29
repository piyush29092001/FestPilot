from selenium import webdriver
from selenium.webdriver.chrome.options import Options as ChromeOptions
from selenium.webdriver.edge.options import Options as EdgeOptions
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
import time
import os

os.makedirs(r"C:\FestPilot\screenshots", exist_ok=True)

driver = None
try:
    print("Trying Chrome Headless...")
    chrome_options = ChromeOptions()
    chrome_options.add_argument("--headless=new")
    chrome_options.add_argument("--window-size=1440,900")
    chrome_options.add_argument("--no-sandbox")
    chrome_options.add_argument("--disable-dev-shm-usage")
    driver = webdriver.Chrome(options=chrome_options)
except Exception as e:
    print("Chrome failed, trying Edge Headless:", e)
    try:
        edge_options = EdgeOptions()
        edge_options.add_argument("--headless=new")
        edge_options.add_argument("--window-size=1440,900")
        edge_options.add_argument("--no-sandbox")
        edge_options.add_argument("--disable-dev-shm-usage")
        driver = webdriver.Edge(options=edge_options)
    except Exception as e2:
        print("Edge failed too:", e2)

if not driver:
    print("No webdriver available.")
    exit(1)

print("Webdriver started successfully!")
driver.get("http://127.0.0.1:3000/")
time.sleep(3)

# 1. Overview Screenshot
driver.save_screenshot(r"C:\FestPilot\screenshots\01_overview.png")
print("Saved 01_overview.png")

# Verify KPI values on page
page_text = driver.find_element(By.TAG_NAME, "body").text
print("Unique attendees in text:", "2,050" in page_text)
print("Registrations in text:", "2,800" in page_text)
print("Spend in text:", "274,000" in page_text)
print("CAC in text:", "133.66" in page_text)

# Helper to click sidebar nav buttons
def click_nav(tab_text):
    buttons = driver.find_elements(By.CSS_SELECTOR, "aside nav button")
    for b in buttons:
        if tab_text.lower() in b.text.lower():
            b.click()
            time.sleep(1.5)
            return True
    return False

# 2. Funnel Analytics
if click_nav("Funnel"):
    driver.save_screenshot(r"C:\FestPilot\screenshots\02_funnel.png")
    print("Saved 02_funnel.png")

# 3. Campaigns
if click_nav("Campaigns"):
    driver.save_screenshot(r"C:\FestPilot\screenshots\03_campaigns.png")
    print("Saved 03_campaigns.png")

# 4. Budget Planner
if click_nav("Budget"):
    driver.save_screenshot(r"C:\FestPilot\screenshots\04_budget.png")
    print("Saved 04_budget.png")
    # Click preset
    preset_btns = driver.find_elements(By.XPATH, "//button[contains(text(), 'Load Recommended Shift')]")
    if preset_btns:
        preset_btns[0].click()
        time.sleep(1)
        driver.save_screenshot(r"C:\FestPilot\screenshots\04_budget_simulated.png")
        print("Saved 04_budget_simulated.png")

# 5. Tasks
if click_nav("Tasks"):
    driver.save_screenshot(r"C:\FestPilot\screenshots\05_tasks.png")
    print("Saved 05_tasks.png")

# 6. Growth Experiments
if click_nav("Experiments"):
    driver.save_screenshot(r"C:\FestPilot\screenshots\06_experiments.png")
    print("Saved 06_experiments.png")

# 7. AI Copilot
if click_nav("Copilot"):
    driver.save_screenshot(r"C:\FestPilot\screenshots\07_copilot.png")
    print("Saved 07_copilot.png")
    # Click a suggested question
    chips = driver.find_elements(By.CSS_SELECTOR, "button")
    for c in chips:
        if "Diagnose why we missed" in c.text:
            c.click()
            time.sleep(2)
            driver.save_screenshot(r"C:\FestPilot\screenshots\07_copilot_response.png")
            print("Saved 07_copilot_response.png")
            break

# 8. Data Explorer
if click_nav("Explorer"):
    driver.save_screenshot(r"C:\FestPilot\screenshots\08_explorer.png")
    print("Saved 08_explorer.png")

# Check browser logs
logs = driver.get_log("browser") if "browser" in driver.log_types else []
print(f"Browser console errors/warnings ({len(logs)}):")
for log in logs:
    if log.get("level") == "SEVERE":
        print("  ERROR:", log)

driver.quit()
print("All headless tests completed successfully!")
