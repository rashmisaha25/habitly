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
function createHabitCard(habit){
    return`
        <article class="habit-card">
            <div class="habit-info">
                <div class="habit-icon">${habit.emoji}</div>
                <div class="habit-details">
                    <h3>${habit.name}</h3>
                    <p>🔥 0 day streak</p>
                </div>
                <button class="delete-btn" data-id="${habit.id}">🗑</button>
            </div>
            <button class="complete-btn ${habit.completedDates.includes(getTodayDate()) ? "completed" : ""}" data-id="${habit.id}">
                <span class="check-circle"></span>${habit.completedDates.includes(getTodayDate()) ? "Done today" : "Mark as done"}</button>
        </article>
    `;
}
function renderHabits(habitsArray){
    const habitGrid=document.getElementById("habitGrid");
    updateDoneTodayStat();
    if(habitsArray.length===0){
        habitGrid.innerHTML="<p>No habits yet. Add your first habit</p>";
        return;
    }
    habitGrid.innerHTML=habitsArray.map(createHabitCard).join("");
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
function updateDoneTodayStat() {

    const today = getTodayDate();

    const completedCount = habits.filter(habit =>
        habit.completedDates.includes(today)
    ).length;

    const totalCount = habits.length;

    document.getElementById("doneTodayStat").textContent =
        `${completedCount}/${totalCount}`;
}
/*habitGrid.addEventListener("click", function(event) {

    const completeButton = event.target.closest(".complete-btn");

    if (completeButton) {

        const habitId = Number(completeButton.dataset.id);

        const habit = habits.find(habit => habit.id === habitId);

        const today = getTodayDate();

        if (habit.completedDates.includes(today)) {

            habit.completedDates = habit.completedDates.filter(date => date !== today);

        } else {

            habit.completedDates.push(today);

        }

        renderHabits(habits);
    }

});*/

habitGrid.addEventListener("click", function(event) {

    const completeButton = event.target.closest(".complete-btn");

    if (completeButton) {

        const habitId = Number(completeButton.dataset.id);
        const habit = habits.find(habit => habit.id === habitId);

        const today = getTodayDate();

        if (habit.completedDates.includes(today)) {
            habit.completedDates = habit.completedDates.filter(date => date !== today);
        } else {
            habit.completedDates.push(today);
        }

        console.log("Updated completed dates:", habit.completedDates);
        saveHabits();
        renderHabits(habits);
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
