// Toggle Full Screen
const main_wrapper_outer_layer = document.getElementById("main_wrapper_outer_layer")
const full_screen_toggle_btn = document.getElementById("full_screen_toggle_btn")

full_screen_toggle_btn.addEventListener("click", () => {
    let classes = ["absolute", "top-0", "bottom-0", "left-0", "right-0", "z-20"]
    classes.forEach(cls => main_wrapper_outer_layer.classList.toggle(cls))
})

// Mobile Search Toggle
const mobile_search_container = document.getElementById("mobile-search")
const mobile_search_toggle_btn = document.getElementById("mobile-search-toggle-btn")

mobile_search_toggle_btn.addEventListener("click", () => {
    mobile_search_container.classList.toggle("-right-[92%]")
    mobile_search_container.classList.toggle("right-0")
})

// Bookmark Badge Logics
const bookmark_badges = document.querySelectorAll(".bookmark_badge")

bookmark_badges.forEach((badge) => {
    badge.addEventListener("click", (e) => {
        // console.log(e.target) // when user click on bookmark badge (badge, star, subject or chapter) - it will return that element (can be badge, star, subject or chapter)

        //1. always find the parent badge container (where ever clicked - badge, star, subject or chapter)
        let clicked_badge = e.target.closest(".bookmark_badge")
        
        // 2. Find the star icon within that specific bookmark badge
        const star = clicked_badge.querySelector('i.fa-star')

        // 3. Now show loading then make the star (filled/bookmarked or unfilled/unbookmarked)
        // 3.1. If alredy loading, prevent another click
        if(star.classList.contains("fa-spin")) return;

        // 3.2. Save current star state (star vs solid star)
        let isSolid = star.classList.contains('fa-solid');

        // 3.3. Show Loading: Remove star icon, add spinner icon
        star.className = 'fa-solid fa-spinner fa-spin group-hover:text-slate-800'

        // 3.4. Wait for some 1 secound
        setTimeout(() => {
            // 3.5. Show solid or regular Star: Toggle the solid state and restore star icon
            if(isSolid){
                // make the star regular not solid
                star.classList = "fa-regular fa-star group-hover:text-slate-800"
                isSolid = false
            }else{
                // make the star solid
                star.classList = "fa-solid fa-star group-hover:text-slate-800"
                isSolid = true
            }
        }, 1000);
    })
})

// Correct option logics 
const all_options = document.querySelectorAll("ol.options_container li");

all_options.forEach((option) => {
  option.addEventListener("click", (e) => {

    const clickedOption = e.currentTarget;
    const card = clickedOption.closest(".question-card");

    // Prevent multiple answering
    if (card.classList.contains("answered")) return;

    card.classList.add("answered");

    const isCorrect = clickedOption.getAttribute("data-correct");

    if (isCorrect) {
      clickedOption.classList.add("bg-green-500");
    } 
    else {
      clickedOption.classList.add("bg-red-500");

      const parentContainer = clickedOption.closest("ol.options_container");

      setTimeout(() => {
        const correctOption = parentContainer.querySelector('li[data-correct="true"]');
        if (correctOption) {
          correctOption.classList.add("bg-green-500");
        }
      }, 300);
    }

  });
});
// correct option logic end //

// Video Solution Logics Start
const solutin_btns = document.querySelectorAll(".solution-btn")
const vdo_sol_popup = document.getElementById("videoPopup")
const vdo_sol_frame = document.getElementById("videoFrame")
const sol_popup_close_btn = document.getElementById("closePopup")

// Generate video iframe & show popup (each tie when user click on any solution btn)
solutin_btns.forEach(btn => {

  btn.addEventListener("click", () => {
    const video = btn.dataset.solution
    const start = btn.dataset.solutionStart
    const end = btn.dataset.solutionEnd
    
    const url = `https://www.youtube.com/embed/${video}?start=${start}&end=${end}&autoplay=1`

    vdo_sol_frame.src = url

    // show loading (after 1s show video solution popup)
    let youtube_icn = btn.querySelector("i.fa-youtube")
    
    // return if icon already spin icon
    if(youtube_icn.classList.contains("fa-spin")) return;

    // make youtube icon into spin icon
    youtube_icn.classList = 'fa-solid fa-spinner fa-spin group-hover:text-red-500'

    // Show video solution popup & reset spin icon to youtube
    setTimeout(() => {
      vdo_sol_popup.classList.remove("hidden")
      vdo_sol_popup.classList.add("flex")

      // reset loading icon into youtube
      youtube_icn.classList = "fa-brands fa-youtube group-hover:text-red-500"
    }, 1000);
  })

})

// Popup Close Function
function closePopup(){
  vdo_sol_frame.src = "";
  vdo_sol_popup.classList.remove("flex");
  vdo_sol_popup.classList.add("hidden");
}

// Hide Popup (when user click on popup close icon)
sol_popup_close_btn.addEventListener("click", closePopup);

// Hide Popup (when user click on empty space)
vdo_sol_popup.addEventListener("click", (e)=>{
  if(e.target === vdo_sol_popup){
    closePopup()
  }
})

// Hide Popup (when user press Escape Button)
document.addEventListener("keydown", (e)=>{
  if(e.key === "Escape"){
    closePopup()
  }
})

/* Video Solution Popup Logic End */

// Refresh icon logic start
const refresh_icons = document.querySelectorAll(".refresh-options-icn");

refresh_icons.forEach((icn) => {
  icn.addEventListener("click", (e) => {

    // don't refresh if not answered yet
    const card = e.target.closest(".question-card");
    if(!card.classList.contains("answered")) return;

    // Show loading icon
    let refresh_icon_i = icn.querySelector("i.fa-arrows-rotate")

    // return (if icon already spin icon)
    if(refresh_icon_i.classList.contains("fa-spin")) return;

    // make the icon spin icon
    refresh_icon_i.classList = 'fa-solid fa-spinner fa-spin group-hover:text-green-500'

    // refresh the options after 1s
    setTimeout(() => {
      const options = card.querySelectorAll(".options_container li");

      options.forEach(opt => {
        opt.classList.remove("bg-green-500","bg-red-500");
      });

      card.classList.remove("answered");

      // reset refresh icon (from spinner to refresh icn)
      refresh_icon_i.classList = 'fa-solid fa-arrows-rotate group-hover:text-green-500'
    }, 1000);

  });
});
/* Refresh icon logic end */