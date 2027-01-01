"""Exercise the deployed site using the native Safari WebDriver on macOS."""
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support import expected_conditions as ec
from selenium.webdriver.support.ui import Select, WebDriverWait

BASE = "https://dharti-raval.github.io/GraphAlgo-website/"
driver = webdriver.Safari()
wait = WebDriverWait(driver, 20)


def find(selector):
    return wait.until(ec.element_to_be_clickable((By.CSS_SELECTOR, selector)))


def button(label):
    wait.until(ec.element_to_be_clickable(
        (By.XPATH, f'//button[normalize-space(.)="{label}" or @aria-label="{label}"]')
    )).click()


try:
    print(driver.capabilities["browserName"], driver.capabilities["browserVersion"])
    for route in ["docs/api-reference/", "examples/", "algorithms/dijkstra/",
                  "matrices/", "playground/", ""]:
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
    driver.execute_script("document.querySelector('#explorer').scrollIntoView()")
    button("BFS")
    button("Next step")
    button("Open site search")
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
    Select(find('[aria-label="Target vertex"]')).select_by_visible_text("1")
    button("Add edge")
    Select(find('[aria-label="Algorithm"]')).select_by_visible_text("Dijkstra")
    button("Step")
    button("Step")
    wait.until(ec.text_to_be_present_in_element((By.CSS_SELECTOR, ".lab"), "v1 distance 1"))
    driver.get(BASE + "matrices/")
    Select(find('[aria-label="Select matrix type"]')).select_by_value("laplacian")
    find("td[tabindex]").click()
    wait.until(ec.presence_of_element_located(
        (By.CSS_SELECTOR, 'svg[role="application"] circle[r="18"]')
    ))
    print("Safari interaction checks passed")
except Exception:
    driver.save_screenshot("safari.png")
    raise
finally:
    driver.quit()
