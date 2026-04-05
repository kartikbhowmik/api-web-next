// Getting Tabs & Their Container
const tabs = document.querySelectorAll("#tabs-container button")
const tab_containers = document.querySelectorAll("#tab-containers-section .tab-container")

tabs.forEach((tab) => {
    tab.addEventListener("click", (e) => {
        // 1. Reset ALL tabs: Remove active classes from everyone
        tabs.forEach(t => t.classList.remove("bg-orange-500", "text-white", "font-semibold"))

        // 2. Activate CLICKED tab: Add classes to the one clicked
        e.target.classList.add("bg-orange-500", "text-white", "font-semibold")

        // 3. Hide ALL containers
        tab_containers.forEach(container => container.classList.add("hidden"))
        
        // 4. Show TARGET container
        const container_to_show = document.getElementById(e.target.getAttribute("data-container-id"))
        if (container_to_show) {
            container_to_show.classList.remove("hidden")
        }
    })
})