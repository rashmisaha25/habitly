let currentFilter = "all";
let habits=[
    {
        id:1,
        name:"Drink Water",
        emoji: "💧",
        completedDates: []
    },
    {
        id: 2,
        name: "Read 20 pages",
        emoji: "📚",
        completedDates: []
    },

    {
        id: 3,
        name: "Morning run",
        emoji: "🏃",
        completedDates: []
    },

    {
        id: 4,
        name: "Meditate",
        emoji: "🧘",
        completedDates: []
    },

      {
        id: 5,
        name: "Code for 1 hour",
        emoji: "💻",
        completedDates: []
    }
];
function saveHabits() {
    try {
        localStorage.setItem("habitlyHabits", JSON.stringify(habits));
    } catch (error) {
        console.log("Unable to save habits:", error);
    }
}
function loadHabits() {
    try {
        const savedHabits = localStorage.getItem("habitlyHabits");

        if (savedHabits !== null) {
            habits = JSON.parse(savedHabits);
        }
    } catch (error) {
        console.log("Unable to load habits:", error);
    }
}

function createHabitCard(habit) {
    const streak = calculateStreak(habit.completedDates);

    return `
        <article class="habit-card">
            <div class="habit-info">
                <div class="habit-icon">${habit.emoji}</div>

                <div class="habit-details">
                    <h3>${habit.name}</h3>
                    <p>🔥 <span class="habit-streak">${streak}</span> day streak</p>
                </div>

                <button class="delete-btn" data-id="${habit.id}" aria-label="Delete ${habit.name}">
                    🗑
                </button>
            </div>

            <button class="complete-btn ${habit.completedDates.includes(getTodayDate()) ? "completed" : ""}" data-id="${habit.id}">
                <span class="check-circle"></span>${habit.completedDates.includes(getTodayDate()) ? "Done today" : "Mark as done"}
            </button>
        </article>
    `;
}

function renderHabits(habitsArray) {
    const habitGrid = document.getElementById("habitGrid");

    updateDoneTodayStat();
    updateBestStreakStat();
    updateWeekRateStat();
    renderWeeklyChart();

    let filteredHabits = habitsArray;

    if (currentFilter === "done") {
        filteredHabits = habitsArray.filter(habit =>
            habit.completedDates.includes(getTodayDate())
        );
    } 
    else if (currentFilter === "pending") {
        filteredHabits = habitsArray.filter(habit =>
            !habit.completedDates.includes(getTodayDate())
        );
    }

    if (filteredHabits.length === 0) {
        if (habitsArray.length === 0) {
            habitGrid.innerHTML = "<p>No habits yet. Add your first habit!</p>";
        } else {
            habitGrid.innerHTML = "<p>No habits to display</p>";
        }
        return;
    }

    habitGrid.innerHTML = filteredHabits.map(createHabitCard).join("");
}
loadHabits();
renderHabits(habits);

let selectedEmoji="💧";
const emojiButtons=document.querySelectorAll('.emoji');
emojiButtons.forEach(button=>{
    button.addEventListener("click",function(){
        emojiButtons.forEach(btn=>{
            btn.classList.remove("active");
        });
        this.classList.add("active");
        selectedEmoji=this.dataset.emoji;
    });
});
// Get the Add Habit elements
const habitInput = document.getElementById("habitInput");
const addHabitBtn = document.getElementById("addHabitBtn");
const habitMessage = document.getElementById("habitMessage");

function addHabit(){
    const habitName=habitInput.value.trim();
    if(habitName===""){
        habitMessage.textContent="Please enter a habit Name";
        return;
    }
    const duplicate=habits.some(habit=>
        habit.name.toLowerCase()===habitName.toLowerCase()
    );
    if(duplicate){
        habitMessage.textContent="This habit already exists";
        return;
    }
    const newHabit={
        id:Date.now(),
        name:habitName,
        emoji:selectedEmoji,
        completedDates:[]
    };
    habits.push(newHabit);
    saveHabits();
    renderHabits(habits);
    habitInput.value="";
    habitMessage.textContent="";
}
addHabitBtn.addEventListener("click",addHabit);
habitInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        addHabit();
    }
});
const habitGrid=document.getElementById("habitGrid");
habitGrid.addEventListener("click",function(event){
    if(event.target.classList.contains("delete-btn")){
        const habitId=Number(event.target.dataset.id);
        const confirmDelete=confirm("are you sure you want to delete this habit?");
        if(confirmDelete){
            habits=habits.filter(habit=>habit.id!==habitId);
            saveHabits();
            renderHabits(habits);
        }
    }
});

function getTodayDate() {
    return new Date().toLocaleDateString('en-CA');
}
function displayCurrentDate() {
    const dateElement = document.getElementById("currentDate");

    const today = new Date();

    dateElement.textContent = today.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric"
    });
}

displayCurrentDate();
function getDateString(daysAgo) {
    const date = new Date();

    date.setDate(date.getDate() - daysAgo);

    return date.toLocaleDateString('en-CA');
}
function calculateStreak(completedDates) {
    let streak = 0;

    let daysAgo = completedDates.includes(getDateString(0)) ? 0 : 1;

    while (completedDates.includes(getDateString(daysAgo))) {
        streak++;
        daysAgo++;
    }

    return streak;
}
function calculateDailyPercentage(daysAgo) {
    const date = getDateString(daysAgo);
    const totalHabits = habits.length;

    if (totalHabits === 0) {
        return 0;
    }

    const completedCount = habits.filter(habit =>
        habit.completedDates.includes(date)
    ).length;

    return Math.round((completedCount / totalHabits) * 100);
}
function renderWeeklyChart() {
    const chart = document.getElementById("weeklyChart");

    chart.innerHTML = "";

    for (let i = 6; i >= 0; i--) {
        const percentage = calculateDailyPercentage(i);

        const date = new Date();
        date.setDate(date.getDate() - i);

        const dayName = date.toLocaleDateString("en-US", {
            weekday: "short"
        });

        const isToday = i === 0;

        const dayElement = document.createElement("div");
        dayElement.className = isToday ? "day today" : "day";

        dayElement.innerHTML = `
            <span class="day-percentage">${percentage}%</span>

            <div class="vertical-bar">
                <div class="vertical-fill"
                     style="height: ${percentage}%; background: ${isToday ? 'var(--teal)' : 'var(--chart-bar)'};">
                </div>
            </div>

            <span class="day-name">${dayName}</span>
        `;

        chart.appendChild(dayElement);
    }
}
function updateDoneTodayStat() {

    const today = getTodayDate();

    const completedCount = habits.filter(habit =>
        habit.completedDates.includes(today)
    ).length;

    const totalCount = habits.length;

    document.getElementById("doneTodayStat").textContent =
        `${completedCount}/${totalCount}`;
}
function updateBestStreakStat() {
    const bestStreak = habits.length === 0
        ? 0
        : Math.max(...habits.map(habit =>
            calculateStreak(habit.completedDates)
        ));

    document.getElementById("bestStreakStat").textContent =
        `${bestStreak} ${bestStreak === 1 ? "day" : "days"}`;
}


function updateWeekRateStat() {
    if (habits.length === 0) {
        document.getElementById("weekRateStat").textContent = "0%";
        return;
    }

    let totalCompletions = 0;
    const totalPossible = habits.length * 7;

    for (let i = 0; i < 7; i++) {
        totalCompletions += habits.filter(habit =>
            habit.completedDates.includes(getDateString(i))
        ).length;
    }

    const weekRate = Math.round(
        (totalCompletions / totalPossible) * 100
    );

    document.getElementById("weekRateStat").textContent =
        `${weekRate}%`;
}


habitGrid.addEventListener("click", function(event) {

    const completeButton = event.target.closest(".complete-btn");

    if (completeButton) {

        const habitId = Number(completeButton.dataset.id);
        const habit = habits.find(habit => habit.id === habitId);
        const previousStreak = calculateStreak(habit.completedDates);

        const today = getTodayDate();

        if (habit.completedDates.includes(today)) {
            habit.completedDates = habit.completedDates.filter(date => date !== today);
        } else {
            habit.completedDates.push(today);
        }

        
        saveHabits();
        renderHabits(habits);
        const newStreak = calculateStreak(habit.completedDates);

if (previousStreak !== newStreak) {
    const streakElement = document.querySelector(
        `.complete-btn[data-id="${habitId}"]`
    ).closest(".habit-card").querySelector(".habit-streak");

    streakElement.classList.add("bump");

    streakElement.addEventListener("animationend", function() {
        streakElement.classList.remove("bump");
    }, { once: true });
}
        const updatedButton = document.querySelector(
    `.complete-btn[data-id="${habitId}"]`
);

if (updatedButton) {
    updatedButton.classList.add("pop");

    updatedButton.addEventListener("animationend", function() {
        updatedButton.classList.remove("pop");
    }, { once: true });
}
    }

});
async function fetchDailyQuote() {
    const quoteElement = document.getElementById("dailyQuote");
    const authorElement = document.getElementById("quoteAuthor");

    quoteElement.textContent = "Loading today's quote...";

    try {
        const response = await fetch("https://dummyjson.com/quotes/random");

        const data = await response.json();

        quoteElement.textContent = `“${data.quote}”`;
        authorElement.textContent = `— ${data.author}`;

    } catch (error) {
        console.log("Unable to fetch quote:", error);

        quoteElement.textContent = "Small steps every day lead to big changes.";
        authorElement.textContent = "— Habitly";
    }
}
fetchDailyQuote();
const filterButtons = document.querySelectorAll(".filter");

filterButtons.forEach(button => {
    button.addEventListener("click", function() {

        filterButtons.forEach(btn => btn.classList.remove("active"));

        this.classList.add("active");

        currentFilter = this.dataset.filter;

        renderHabits(habits);
    });
});

const themeToggle = document.getElementById("themeToggle");

function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);

    if (theme === "dark") {
        themeToggle.textContent = "🌙";
        themeToggle.setAttribute("aria-label", "Switch to light mode");
    } else {
        themeToggle.textContent = "☀️";
        themeToggle.setAttribute("aria-label", "Switch to dark mode");
    }
}


const savedTheme = localStorage.getItem("habitlyTheme");

const initialTheme = savedTheme ||
    (window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light");

applyTheme(initialTheme);


themeToggle.addEventListener("click", function() {
    const currentTheme =
        document.documentElement.getAttribute("data-theme");

    const newTheme = currentTheme === "dark" ? "light" : "dark";

    applyTheme(newTheme);
    localStorage.setItem("habitlyTheme", newTheme);
});
