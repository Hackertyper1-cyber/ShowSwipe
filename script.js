/* ==========================================
   ShowSwipe
   TVMaze API Recommendation App
========================================== */


/* ==========================================
   API CONFIGURATION
========================================== */

const API_URL = "https://api.tvmaze.com/shows";


/* ==========================================
   APP STATE
========================================== */

let shows = [];
let currentIndex = 0;

let likedShows = [];
let likedGenres = [];

let recommendations = [];

let swipeCount = 0;

let currentShow = null;


/* ==========================================
   DOM ELEMENTS
========================================== */

const loadingScreen = document.getElementById("loading-screen");

const swipeScreen = document.getElementById("swipe-screen");
const recommendationScreen = document.getElementById("recommendations-screen");
const detailsScreen = document.getElementById("details-screen");

const showCard = document.getElementById("show-card");

const showImage = document.getElementById("show-image");
const showTitle = document.getElementById("show-title");
const showGenres = document.getElementById("show-genres");
const showSummary = document.getElementById("show-summary");

const swipeCounter = document.getElementById("swipeCount");

const likeBtn = document.getElementById("likeBtn");
const skipBtn = document.getElementById("skipBtn");

const detailsBtn = document.getElementById("detailsBtn");


/* ==========================================
   START APP
========================================== */


document.addEventListener(
    "DOMContentLoaded",
    loadShows
);



/* ==========================================
   FETCH TVMAZE SHOWS
========================================== */


async function loadShows(){

    try {

        const response = await fetch(API_URL);

        shows = await response.json();


        // remove shows without images
        shows = shows.filter(
            show => show.image
        );


        // shuffle shows
        shows.sort(
            () => Math.random() - 0.5
        );


        loadingScreen.style.display="none";

        swipeScreen.classList.add("active");


        displayShow();


    }

    catch(error){

        console.error(
            "TVMaze API Error:",
            error
        );

        alert(
            "Unable to load shows."
        );

    }

}



/* ==========================================
   DISPLAY CURRENT SHOW
========================================== */


function displayShow(){


    if(currentIndex >= shows.length){

        finishSwiping();

        return;

    }


    currentShow = shows[currentIndex];


    showImage.src =
        currentShow.image.original;


    showTitle.textContent =
        currentShow.name;


    showGenres.innerHTML="";


    currentShow.genres.forEach(
        genre=>{

            showGenres.innerHTML +=
            `
            <span>${genre}</span>
            `;

        }
    );


    let summary =
        currentShow.summary
        || "No summary available.";


    summary =
        cleanHTML(summary);


    if(summary.length > 150){

        summary =
        summary.substring(0,150)
        +"...";

    }


    showSummary.textContent =
        summary;


    swipeCounter.textContent =
    `${swipeCount} / 10`;

}



/* ==========================================
   LIKE / SKIP
========================================== */


likeBtn.onclick = () =>
{

    swipeShow("like");

};


skipBtn.onclick = () =>
{

    swipeShow("skip");

};



function swipeShow(action){


    if(action==="like"){

        saveLikedShow(
            currentShow
        );

        animateCard(
            "right"
        );

    }


    else{

        animateCard(
            "left"
        );

    }


    swipeCount++;

    currentIndex++;


    setTimeout(()=>{


        if(swipeCount >=10){

            finishSwiping();

        }

        else{

            displayShow();

        }


    },500);



}



/* ==========================================
   SAVE LIKED SHOWS + GENRES
========================================== */


function saveLikedShow(show){


    likedShows.push(show);



    show.genres.forEach(
        genre=>{

            if(
                !likedGenres.includes(genre)
            ){

                likedGenres.push(
                    genre
                );

            }

        }
    );

}



/* ==========================================
   CARD ANIMATION
========================================== */


function animateCard(direction){


    if(direction==="right"){

        showCard.classList.add(
            "swipe-right"
        );

    }

    else{

        showCard.classList.add(
            "swipe-left"
        );

    }


    setTimeout(()=>{

        showCard.className =
        "show-card";


    },500);


}



/* ==========================================
   TOUCH + MOUSE SWIPE SYSTEM
========================================== */


let startX = 0;

let currentX = 0;


showCard.addEventListener(
"pointerdown",
(e)=>{


    startX=e.clientX;

    showCard.setPointerCapture(
        e.pointerId
    );

});


showCard.addEventListener(
"pointermove",
(e)=>{


    if(!startX)
        return;


    currentX =
    e.clientX-startX;


    showCard.style.transform =
    `
    translateX(${currentX}px)
    rotate(${currentX/20}deg)
    `;


});


showCard.addEventListener(
"pointerup",
()=>{


    if(
        Math.abs(currentX)>100
    ){

        if(currentX>0){

            swipeShow("like");

        }

        else{

            swipeShow("skip");

        }


    }


    else{

        showCard.style.transform="";

    }


    startX=0;

    currentX=0;


});



/* ==========================================
   RECOMMENDATION SYSTEM
========================================== */


function finishSwiping(){


    generateRecommendations();


    swipeScreen.classList.remove(
        "active"
    );


    recommendationScreen.classList.add(
        "active"
    );


}



/* ==========================================
   FIND MATCHING SHOWS
========================================== */


function generateRecommendations(){


    recommendations =
    shows.filter(
        show=>{


            let alreadySeen =
            likedShows.some(
                liked =>
                liked.id===show.id
            );


            let matches =
            show.genres.some(
                genre =>
                likedGenres.includes(
                    genre
                )
            );


            return (
                !alreadySeen
                &&
                matches
            );


        }
    )
    .slice(0,8);



    document.getElementById(
        "likedGenres"
    )
    .textContent =
    likedGenres.join(
        " • "
    );



    renderRecommendations();


}



/* ==========================================
   SHOW RECOMMENDATION CARDS
========================================== */


function renderRecommendations(){


const grid =
document.getElementById(
"recommendationGrid"
);


grid.innerHTML="";



recommendations.forEach(
show=>{


grid.innerHTML +=

`
<div class="recommendation-card">

<img src="${show.image.original}">


<div class="info">

<h3>
${show.name}
</h3>


<p>
${show.genres.join(", ")}
</p>


<p>
⭐ ${
show.rating.average
|| "N/A"
}
</p>


<button onclick="openDetails(${show.id})">

View Details

</button>


</div>


</div>
`;


});


}



/* ==========================================
   DETAILS PAGE
========================================== */


function openDetails(id){


let show =
shows.find(
item=>item.id===id
);



if(!show)
return;



currentShow=show;


swipeScreen.classList.remove(
"active"
);


recommendationScreen.classList.remove(
"active"
);


detailsScreen.classList.add(
"active"
);



document.getElementById(
"details-image"
).src =
show.image.original;



document.getElementById(
"details-title"
).textContent =
show.name;



document.getElementById(
"details-summary"
).innerHTML =
show.summary ||
"No summary available.";



document.getElementById(
"details-status"
).textContent =
show.status;



document.getElementById(
"details-rating"
).textContent =
show.rating.average
||
"N/A";



document.getElementById(
"details-network"
).textContent =
show.network?.name
||
"Not available";



document.getElementById(
"details-genres"
).innerHTML =
show.genres
.map(
g=>`<span>${g}</span>`
)
.join("");

}



/* ==========================================
   SAVE TO MY LIST
========================================== */


document
.getElementById("saveShowBtn")
.onclick=function(){


let list =
JSON.parse(
localStorage.getItem(
"myList"
)
)
|| [];



if(
!list.some(
show=>show.id===currentShow.id
)
){

list.push(
currentShow
);


localStorage.setItem(
"myList",
JSON.stringify(list)
);


alert(
"Added to My List"
);


}


};



/* ==========================================
   HELPERS
========================================== */


function cleanHTML(text){

return text.replace(
/<[^>]*>/g,
""
);

}