"""Exercise the deployed site using the native Safari WebDriver on macOS."""
import sys
import traceback
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support import expected_conditions as ec
from selenium.webdriver.support.ui import Select, WebDriverWait

BASE = "https://dharti-raval.github.io/GraphAlgo-website/"


def diagnostic(kind, error, tb):
    line = next((f.lineno for f in reversed(traceback.extract_tb(tb)) if f.filename.endswith("safari.py")), 0)
    message = str(error).splitlines()[0][:220] if str(error) else ""
    print(f"::error file=scripts/safari.py,line={line}::{kind.__name__} at {stage} ({line}) {message}")
    sys.__excepthook__(kind, error, tb)


stage = "Start Safari"
sys.excepthook = diagnostic
driver = webdriver.Safari()
wait = WebDriverWait(driver, 20)


def find(selector):
    return wait.until(ec.element_to_be_clickable((By.CSS_SELECTOR, selector)))


def center(element):
    # SafariDriver cannot reliably interact with options in an offscreen select.
    driver.execute_script(
        'arguments[0].scrollIntoView({block:"center", behavior:"instant"})', element
    )
    wait.until(lambda d: d.execute_script(
        "const rect = arguments[0].getBoundingClientRect();"
        "return rect.top >= 76 && rect.bottom <= innerHeight", element
    ))
    return element


def choose(label, value):
    global stage
    stage = f"Choose {value} from {label}"
    element = center(find(f'[aria-label="{label}"]'))
    Select(element).select_by_visible_text(value)
    wait.until(lambda d: Select(element).first_selected_option.text == value)


def button(label):
    global stage
    stage = "Click " + label
    element = wait.until(ec.element_to_be_clickable(
        (By.XPATH, f'//button[normalize-space(.)="{label}" or @aria-label="{label}"]')
    ))
    driver.execute_script('arguments[0].scrollIntoView({block:"center", behavior:"instant"})', element)
    element.click()


try:
    print("::notice::Native Safari " + driver.capabilities["browserVersion"])
    for route in ["docs/api-reference/", "examples/", "algorithms/dijkstra/",
                  "matrices/", "playground/", ""]:
        stage = "Load " + route
        driver.get(BASE + route)
        find("h1")
        for width in [768, 1280]:
            driver.set_window_size(width, 820)
            wait.until(lambda d: d.execute_script(
                "return document.documentElement.scrollWidth <= window.innerWidth"
            ))
        print("Checked", driver.current_url)

    button("Switch to dark theme")
    driver.refresh()
    button("Switch to light theme")
    button("Play trace")
    button("Pause trace")
    button("Reset trace")
    driver.execute_script("document.querySelector('#explorer').scrollIntoView({behavior:'instant'})")
    button("BFS")
    button("Next step")
    button("Open site search")
    stage = "Search for Dijkstra"
    search = find('[role="dialog"] input')
    search.send_keys("Dijkstra")
    wait.until(ec.text_to_be_present_in_element(
        (By.CSS_SELECTOR, '[role="option"][aria-selected="true"]'), "Dijkstra"
    ))
    search.send_keys(Keys.ENTER)
    wait.until(ec.url_contains("/algorithms/dijkstra/"))
    button("Next step")
    button("Play")
    button("Pause")
    driver.get(BASE + "playground/")
    button("Clear")
    button("Add vertex")
    button("Add vertex")
    choose("Target vertex", "1")
    button("Add edge")
    choose("Algorithm", "Dijkstra")
    button("Step")
    button("Step")
    wait.until(ec.text_to_be_present_in_element((By.CSS_SELECTOR, ".lab"), "v1 distance 1"))
    stage = "Inspect Laplacian"
    driver.get(BASE + "matrices/")
    choose("Select matrix type", "Laplacian (L)")
    center(find("td[tabindex]")).click()
    wait.until(ec.presence_of_element_located(
        (By.CSS_SELECTOR, 'svg[role="application"] circle[r="18"]')
    ))
    print("Safari interaction checks passed")
except Exception:
    try:
        driver.save_screenshot("safari.png")
    except Exception:
        pass
    raise
finally:
    driver.quit()
