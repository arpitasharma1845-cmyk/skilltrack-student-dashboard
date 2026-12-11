
// ===================================
// SKILLTRACK - INTERACTIVE DASHBOARD
// ===================================

// Load saved tasks from browser storage
function loadTasks() {
    try {
        const savedTasks = localStorage.getItem("skilltrackTasks");

        if (!savedTasks) return [];

        const parsedTasks = JSON.parse(savedTasks);

        if (!Array.isArray(parsedTasks)) {
            throw new TypeError("Saved tasks must be an array.");
        }

        return parsedTasks.filter(task =>
            task &&
            typeof task.id !== "undefined" &&
            typeof task.name === "string" &&
            typeof task.category === "string" &&
            typeof task.completed === "boolean"
        );
    } catch (error) {
        console.warn("SkillTrack could not load saved tasks.", error);
        return [];
    }
}

let tasks = loadTasks();
let rewards = loadRewards();
let settings = loadSettings();

let currentFilter = "all";
let searchQuery = "";
let renderPlanner = null;
let achievementToastTimer = null;
let editingTaskId = null;
let editingDashboardTaskId = null;

// HTML elements
const taskInput = document.getElementById("taskInput");
const categoryInput = document.getElementById("categoryInput");
const taskList = document.getElementById("taskList");
const addButton = document.getElementById("addButton");
const emptyMessage = document.getElementById("emptyMessage");
const weeklyChart = document.getElementById("weeklyChart");
const weeklyTotal = document.getElementById("weeklyTotal");
const weeklyEmptyMessage = document.getElementById("weeklyEmptyMessage");
const taskSearch = document.getElementById("taskSearch");
const calendarGrid = document.getElementById("calendarGrid");
const calendarMonthLabel = document.getElementById("calendarMonthLabel");
const previousMonthButton = document.getElementById("previousMonthButton");
const nextMonthButton = document.getElementById("nextMonthButton");
const selectedDateLabel = document.getElementById("selectedDateLabel");
const selectedDateTaskCount = document.getElementById("selectedDateTaskCount");
const plannerTaskForm = document.getElementById("plannerTaskForm");
const plannerFormTitle = document.getElementById("plannerFormTitle");
const plannerTaskName = document.getElementById("plannerTaskName");
const plannerCategory = document.getElementById("plannerCategory");
const plannerPriority = document.getElementById("plannerPriority");
const plannerDueDate = document.getElementById("plannerDueDate");
const plannerSubmitButton = document.getElementById("plannerSubmitButton");
const cancelPlannerEdit = document.getElementById("cancelPlannerEdit");
const scheduledTaskList = document.getElementById("scheduledTaskList");
const scheduledTaskEmpty = document.getElementById("scheduledTaskEmpty");
const overdueTaskList = document.getElementById("overdueTaskList");
const overdueTaskEmpty = document.getElementById("overdueTaskEmpty");
const upcomingTaskList = document.getElementById("upcomingTaskList");
const upcomingTaskEmpty = document.getElementById("upcomingTaskEmpty");
const totalXp = document.getElementById("totalXp");
const xpCard = document.querySelector(".xp-card");
const currentLevel = document.getElementById("currentLevel");
const levelProgressText = document.getElementById("levelProgressText");
const levelProgressPercent = document.getElementById("levelProgressPercent");
const levelProgress = document.querySelector(".level-progress");
const levelProgressBar = document.getElementById("levelProgressBar");
const unlockedAchievementCount = document.getElementById("unlockedAchievementCount");
const achievementGrid = document.getElementById("achievementGrid");
const achievementToast = document.getElementById("achievementToast");
const achievementToastTitle = document.getElementById("achievementToastTitle");
const achievementToastMessage = document.getElementById("achievementToastMessage");
const assistantChat = document.getElementById("assistantChat");
const assistantTyping = document.getElementById("assistantTyping");
const assistantForm = document.getElementById("assistantForm");
const assistantInput = document.getElementById("assistantInput");
const clearAssistantHistory = document.getElementById("clearAssistantHistory");
const landingPage = document.getElementById("landingPage");
const dashboardApp = document.getElementById("dashboardApp");
const landingThemeButton = document.getElementById("landingThemeButton");
const backToLanding = document.getElementById("backToLanding");
const profileName = document.getElementById("profileName");
const profileNameInput = document.getElementById("profileNameInput");
const profileEmailInput = document.getElementById("profileEmailInput");
const profileSettingsForm = document.getElementById("profileSettingsForm");
const profileSaveStatus = document.getElementById("profileSaveStatus");
const weeklyReminderSetting = document.getElementById("weeklyReminderSetting");
const compactTasksSetting = document.getElementById("compactTasksSetting");
const voiceGuideSetting = document.getElementById("voiceGuideSetting");
const settingsSaveStatus = document.getElementById("settingsSaveStatus");
const exportJsonButton = document.getElementById("exportJsonButton");
const exportCsvButton = document.getElementById("exportCsvButton");
const exportStatus = document.getElementById("exportStatus");
const cancelTaskEdit = document.getElementById("cancelTaskEdit");

function showDashboard() {
    landingPage.hidden = true;
    dashboardApp.hidden = false;
    document.body.classList.add("dashboard-view");
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (
        window.location.hash !== "#dashboard" &&
        !dashboardHashes.includes(window.location.hash)
    ) {
        history.replaceState(null, "", "#dashboard");
    }

    if (typeof voiceGuide !== "undefined") {
        voiceGuide.onDashboardOpened();
    }
}

function showLanding() {
    dashboardApp.hidden = true;
    landingPage.hidden = false;
    document.body.classList.remove("dashboard-view");
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (window.location.hash !== "#home") {
        history.replaceState(null, "", "#home");
    }

    if (typeof voiceGuide !== "undefined") {
        voiceGuide.onLeavingDashboard();
    }
}

document.querySelectorAll("[data-open-dashboard]").forEach(button => {
    button.addEventListener("click", showDashboard);
});

backToLanding.addEventListener("click", showLanding);

const XP_PER_TASK = 10;
const LEVELS = [
    { name: "Beginner", minXp: 0, nextXp: 100 },
    { name: "Intermediate", minXp: 100, nextXp: 250 },
    { name: "Advanced", minXp: 250, nextXp: 500 },
    { name: "Master", minXp: 500, nextXp: null }
];
const ACHIEVEMENTS = [
    {
        id: "first-step",
        title: "First Step",
        description: "Complete your first learning task.",
        icon: "★",
        target: 1
    },
    {
        id: "quick-learner",
        title: "Quick Learner",
        description: "Complete 10 learning tasks.",
        icon: "⚡",
        target: 10
    },
    {
        id: "dedicated-student",
        title: "Dedicated Student",
        description: "Complete 50 learning tasks.",
        icon: "🎓",
        target: 50
    },
    {
        id: "consistency-champion",
        title: "Consistency Champion",
        description: "Maintain a 7-day learning streak.",
        icon: "🔥",
        target: 7
    },
    {
        id: "goal-crusher",
        title: "Goal Crusher",
        description: "Complete every task in a learning goal.",
        icon: "🏆",
        target: 1
    }
];

function loadRewards() {
    try {
        const savedRewards = localStorage.getItem("skilltrackRewards");

        if (!savedRewards) {
            return {
                xp: 0,
                completedTaskIds: [],
                unlockedAchievements: [],
                completedGoalCategories: []
            };
        }

        const parsedRewards = JSON.parse(savedRewards);

        return {
            xp: Number.isFinite(parsedRewards.xp) && parsedRewards.xp >= 0
                ? parsedRewards.xp
                : 0,
            completedTaskIds: Array.isArray(parsedRewards.completedTaskIds)
                ? [...new Set(parsedRewards.completedTaskIds)]
                : [],
            unlockedAchievements: Array.isArray(parsedRewards.unlockedAchievements)
                ? [...new Set(parsedRewards.unlockedAchievements)]
                : [],
            completedGoalCategories: Array.isArray(parsedRewards.completedGoalCategories)
                ? [...new Set(parsedRewards.completedGoalCategories)]
                : []
        };
    } catch (error) {
        console.warn("SkillTrack could not load rewards.", error);
        return {
            xp: 0,
            completedTaskIds: [],
            unlockedAchievements: [],
            completedGoalCategories: []
        };
    }
}

function saveRewards() {
    try {
        localStorage.setItem("skilltrackRewards", JSON.stringify(rewards));
    } catch (error) {
        console.warn("SkillTrack could not save rewards.", error);
    }
}

function loadSettings() {
    const defaults = {
        profile: {
            name: "Alex Student",
            email: ""
        },
        weeklyReminders: true,
        compactTasks: false,
        voiceGuideEnabled: true,
        voiceGuideMuted: false
    };

    try {
        const savedSettings = localStorage.getItem("skilltrackSettings");

        if (!savedSettings) return defaults;

        const parsedSettings = JSON.parse(savedSettings);

        return {
            profile: {
                name: typeof parsedSettings.profile?.name === "string" &&
                    parsedSettings.profile.name.trim()
                    ? parsedSettings.profile.name.trim()
                    : defaults.profile.name,
                email: typeof parsedSettings.profile?.email === "string"
                    ? parsedSettings.profile.email
                    : ""
            },
            weeklyReminders: typeof parsedSettings.weeklyReminders === "boolean"
                ? parsedSettings.weeklyReminders
                : defaults.weeklyReminders,
            compactTasks: typeof parsedSettings.compactTasks === "boolean"
                ? parsedSettings.compactTasks
                : defaults.compactTasks,
            voiceGuideEnabled: typeof parsedSettings.voiceGuideEnabled === "boolean"
                ? parsedSettings.voiceGuideEnabled
                : defaults.voiceGuideEnabled,
            voiceGuideMuted: typeof parsedSettings.voiceGuideMuted === "boolean"
                ? parsedSettings.voiceGuideMuted
                : defaults.voiceGuideMuted
        };
    } catch (error) {
        console.warn("SkillTrack could not load settings.", error);
        return defaults;
    }
}

function saveSettings() {
    try {
        localStorage.setItem("skilltrackSettings", JSON.stringify(settings));
    } catch (error) {
        console.warn("SkillTrack could not save settings.", error);
    }
}

function getCompletedGoalCategories() {
    return ["Python", "SQL", "Power BI", "Excel"].filter(category => {
        const categoryTasks = tasks.filter(task => task.category === category);

        return categoryTasks.length > 0 &&
            categoryTasks.every(task => task.completed);
    });
}

function getAchievementProgress(achievement) {
    const completedTaskCount = rewards.completedTaskIds.length;

    switch (achievement.id) {
        case "first-step":
            return Math.min(completedTaskCount, achievement.target);
        case "quick-learner":
            return Math.min(completedTaskCount, achievement.target);
        case "dedicated-student":
            return Math.min(completedTaskCount, achievement.target);
        case "consistency-champion":
            return Math.min(calculateStreak(), achievement.target);
        case "goal-crusher":
            return Math.min(rewards.completedGoalCategories.length, achievement.target);
        default:
            return 0;
    }
}

function syncRewards(celebrate = false) {
    const completedTaskIds = new Set(rewards.completedTaskIds);
    const unlockedAchievements = new Set(rewards.unlockedAchievements);
    const completedGoalCategories = new Set(rewards.completedGoalCategories);
    let rewardsChanged = false;
    let xpAwarded = false;

    tasks.forEach(task => {
        if (
            task.completed &&
            !completedTaskIds.has(task.id)
        ) {
            completedTaskIds.add(task.id);
            rewards.xp += XP_PER_TASK;
            xpAwarded = true;
            rewardsChanged = true;
        }

        if (task.completed && task.xpAwarded !== true) {
            task.xpAwarded = true;
            rewardsChanged = true;
        }
    });

    getCompletedGoalCategories().forEach(category => {
        if (!completedGoalCategories.has(category)) {
            completedGoalCategories.add(category);
            rewardsChanged = true;
        }
    });

    rewards.completedTaskIds = [...completedTaskIds];
    rewards.completedGoalCategories = [...completedGoalCategories];

    const achievementProgress = ACHIEVEMENTS.map(achievement => ({
        achievement,
        progress: getAchievementProgress(achievement)
    }));

    const newlyUnlocked = [];

    achievementProgress.forEach(({ achievement, progress }) => {
        if (
            progress >= achievement.target &&
            !unlockedAchievements.has(achievement.id)
        ) {
            unlockedAchievements.add(achievement.id);
            newlyUnlocked.push(achievement);
            rewardsChanged = true;
        }
    });

    rewards.unlockedAchievements = [...unlockedAchievements];

    if (rewardsChanged) {
        saveTasks();
        saveRewards();
    }

    updateGamification();

    if (celebrate && xpAwarded) {
        animateXpReward();
    }

    if (celebrate && newlyUnlocked.length > 0) {
        showAchievementToast(newlyUnlocked[0]);
    }
}

function getLevelInfo() {
    const current = [...LEVELS]
        .reverse()
        .find(level => rewards.xp >= level.minXp) || LEVELS[0];
    const currentIndex = LEVELS.findIndex(level => level.name === current.name);
    const next = LEVELS[currentIndex + 1] || null;

    if (!next) {
        return {
            current,
            next,
            progress: 100,
            progressText: "Maximum level reached"
        };
    }

    const range = next.minXp - current.minXp;
    const progressXp = rewards.xp - current.minXp;
    const progress = Math.min(
        100,
        Math.round((progressXp / range) * 100)
    );

    return {
        current,
        next,
        progress,
        progressText: `${progressXp} / ${range} XP`
    };
}

function updateGamification() {
    const levelInfo = getLevelInfo();

    totalXp.textContent = rewards.xp;
    currentLevel.textContent = levelInfo.current.name;
    levelProgressText.textContent = levelInfo.next
        ? `${levelInfo.progressText} to ${levelInfo.next.name}`
        : levelInfo.progressText;
    levelProgressPercent.textContent = `${levelInfo.progress}%`;
    levelProgressBar.style.width = `${levelInfo.progress}%`;
    levelProgress.setAttribute("aria-valuenow", levelInfo.progress);
    unlockedAchievementCount.textContent = rewards.unlockedAchievements.length;

    achievementGrid.innerHTML = "";

    ACHIEVEMENTS.forEach(achievement => {
        const progress = getAchievementProgress(achievement);
        const unlocked = rewards.unlockedAchievements.includes(achievement.id);
        const percentage = Math.min(
            100,
            Math.round((progress / achievement.target) * 100)
        );
        const card = document.createElement("article");
        card.className = `achievement-card ${unlocked ? "unlocked" : "locked"}`;

        const badge = document.createElement("div");
        badge.className = "achievement-badge";
        badge.textContent = unlocked ? achievement.icon : "🔒";
        badge.setAttribute("aria-hidden", "true");

        const state = document.createElement("span");
        state.className = "achievement-state";
        state.textContent = unlocked ? "UNLOCKED" : "LOCKED";

        const title = document.createElement("h3");
        title.textContent = achievement.title;

        const description = document.createElement("p");
        description.textContent = achievement.description;

        const progressMeta = document.createElement("div");
        progressMeta.className = "achievement-progress-meta";

        const progressLabel = document.createElement("span");
        progressLabel.textContent = unlocked ? "Completed" : "Progress";

        const progressValue = document.createElement("strong");
        progressValue.textContent = `${progress} / ${achievement.target}`;

        const progressTrack = document.createElement("div");
        progressTrack.className = "achievement-progress";
        progressTrack.setAttribute("role", "progressbar");
        progressTrack.setAttribute("aria-label", `${achievement.title} progress`);
        progressTrack.setAttribute("aria-valuemin", "0");
        progressTrack.setAttribute("aria-valuemax", achievement.target);
        progressTrack.setAttribute("aria-valuenow", progress);

        const progressBar = document.createElement("span");
        progressBar.style.width = `${percentage}%`;

        progressMeta.appendChild(progressLabel);
        progressMeta.appendChild(progressValue);
        progressTrack.appendChild(progressBar);
        card.appendChild(badge);
        card.appendChild(state);
        card.appendChild(title);
        card.appendChild(description);
        card.appendChild(progressMeta);
        card.appendChild(progressTrack);
        achievementGrid.appendChild(card);
    });
}

function animateXpReward() {
    xpCard.classList.remove("xp-earned");
    void xpCard.offsetWidth;
    xpCard.classList.add("xp-earned");

    window.setTimeout(() => {
        xpCard.classList.remove("xp-earned");
    }, 900);
}

function showAchievementToast(achievement) {
    window.clearTimeout(achievementToastTimer);
    achievementToastTitle.textContent = "Achievement unlocked!";
    achievementToastMessage.textContent =
        `${achievement.title}: ${achievement.description}`;
    achievementToast.hidden = false;

    achievementToastTimer = window.setTimeout(() => {
        achievementToast.hidden = true;
    }, 4000);
}

const ASSISTANT_STORAGE_KEY = "skilltrackAssistantHistory";
const ASSISTANT_MAX_HISTORY = 50;
const ASSISTANT_QUICK_MESSAGES = {
    plan: "Create my study plan",
    today: "What should I learn today?",
    progress: "Analyze my progress",
    breakdown: "Break down my learning goal"
};

function loadAssistantHistory() {
    try {
        const savedHistory = localStorage.getItem(ASSISTANT_STORAGE_KEY);

        if (!savedHistory) return [];

        const parsedHistory = JSON.parse(savedHistory);

        if (!Array.isArray(parsedHistory)) return [];

        return parsedHistory
            .filter(message =>
                message &&
                (message.role === "user" || message.role === "assistant") &&
                typeof message.text === "string"
            )
            .slice(-ASSISTANT_MAX_HISTORY);
    } catch (error) {
        console.warn("SkillTrack could not load assistant history.", error);
        return [];
    }
}

let assistantHistory = loadAssistantHistory();

function saveAssistantHistory() {
    try {
        localStorage.setItem(
            ASSISTANT_STORAGE_KEY,
            JSON.stringify(assistantHistory.slice(-ASSISTANT_MAX_HISTORY))
        );
    } catch (error) {
        console.warn("SkillTrack could not save assistant history.", error);
    }
}

function getAssistantDataSnapshot() {
    const pendingTasks = tasks
        .filter(task => !task.completed)
        .map(task => ({
            id: task.id,
            name: task.name,
            category: task.category,
            priority: getTaskPriority(task),
            dueDate: getTaskDueDateKey(task)
        }));
    const completedTasks = tasks.filter(task => task.completed);
    const overdueTasks = pendingTasks.filter(task =>
        task.dueDate && task.dueDate < getLocalDateKey(new Date())
    );
    const upcomingTasks = pendingTasks.filter(task =>
        task.dueDate && task.dueDate >= getLocalDateKey(new Date())
    );
    const goalProgress = ["Python", "SQL", "Power BI", "Excel"].map(category => {
        const categoryTasks = tasks.filter(task => task.category === category);
        const completed = categoryTasks.filter(task => task.completed).length;

        return {
            category,
            completed,
            total: categoryTasks.length,
            percentage: categoryTasks.length === 0
                ? 0
                : Math.round((completed / categoryTasks.length) * 100)
        };
    });

    return {
        pendingTasks,
        completedTasks,
        overdueTasks,
        upcomingTasks,
        goalProgress,
        streak: calculateStreak(),
        completionRate: tasks.length === 0
            ? 0
            : Math.round((completedTasks.length / tasks.length) * 100),
        xp: rewards.xp,
        level: getLevelInfo().current.name
    };
}

function getPrioritizedPendingTasks(snapshot) {
    const priorityRank = { High: 0, Medium: 1, Low: 2 };
    const todayKey = getLocalDateKey(new Date());

    return [...snapshot.pendingTasks].sort((first, second) => {
        const firstOverdue = first.dueDate && first.dueDate < todayKey;
        const secondOverdue = second.dueDate && second.dueDate < todayKey;

        return Number(secondOverdue) - Number(firstOverdue) ||
            priorityRank[first.priority] - priorityRank[second.priority] ||
            (first.dueDate || "9999-12-31").localeCompare(
                second.dueDate || "9999-12-31"
            ) ||
            first.name.localeCompare(second.name);
    });
}

function createStudyPlan(snapshot) {
    const prioritizedTasks = getPrioritizedPendingTasks(snapshot);

    if (prioritizedTasks.length === 0) {
        return "Your queue is clear. A balanced study day would be:\n" +
            "• 20 min: Review notes from your latest topic\n" +
            "• 30 min: Practice one short exercise\n" +
            "• 10 min: Plan tomorrow's learning goal";
    }

    const studyBlocks = [
        { duration: "25 min", label: "Focus" },
        { duration: "35 min", label: "Deep work" },
        { duration: "20 min", label: "Practice" },
        { duration: "15 min", label: "Review" }
    ];
    const selectedTasks = prioritizedTasks.slice(0, studyBlocks.length);
    const plan = selectedTasks.map((task, index) => {
        const deadline = task.dueDate
            ? ` — due ${formatDateKey(task.dueDate)}`
            : "";

        return `${index + 1}. ${studyBlocks[index].duration} ${studyBlocks[index].label}: ` +
            `${task.name} (${task.priority} priority${deadline})`;
    });

    const overdueNote = snapshot.overdueTasks.length > 0
        ? `\nStart with ${snapshot.overdueTasks.length} overdue task${snapshot.overdueTasks.length === 1 ? "" : "s"} before adding new work.`
        : "\nUse a 5-minute break between blocks to keep your attention fresh.";

    return `Smart study plan for today:\n${plan.join("\n")}${overdueNote}`;
}

function recommendNextTask(snapshot) {
    const [nextTask] = getPrioritizedPendingTasks(snapshot);

    if (!nextTask) {
        return "You have no pending tasks. Add one learning task, or review a completed topic for 20 minutes.";
    }

    const deadline = nextTask.dueDate
        ? ` It is due ${formatDateKey(nextTask.dueDate)}.`
        : " It has no deadline yet.";

    return `Your best next task is "${nextTask.name}" (${nextTask.category}, ${nextTask.priority} priority).${deadline}\n` +
        "Suggested approach: spend 25 minutes on one focused step, then check your progress.";
}

function analyzeProgress(snapshot) {
    const missedDeadlines = snapshot.overdueTasks.length;
    const topGoal = [...snapshot.goalProgress]
        .sort((first, second) => second.percentage - first.percentage)[0];
    const progressSummary =
        `${snapshot.completedTasks.length} completed, ${snapshot.pendingTasks.length} pending, ` +
        `${snapshot.completionRate}% overall completion, and a ${snapshot.streak}-day streak.`;
    const deadlineSummary = missedDeadlines === 0
        ? "You have no missed deadlines."
        : `You have ${missedDeadlines} missed deadline${missedDeadlines === 1 ? "" : "s"} to review.`;
    const goalSummary = topGoal && topGoal.total > 0
        ? `Your strongest goal is ${topGoal.category} at ${topGoal.percentage}% completion.`
        : "Add tasks to a learning goal to see category progress.";
    const suggestion = missedDeadlines > 0
        ? "Reschedule overdue tasks or complete the smallest one first to regain momentum."
        : snapshot.pendingTasks.length > 0
            ? "Keep your workload focused by completing one high-priority task before adding another."
            : "Maintain your momentum with a short review session.";

    return `Smart progress insight:\n${progressSummary}\n${deadlineSummary}\n${goalSummary}\n${suggestion}`;
}

function breakDownLearningGoal(message, snapshot) {
    const requestedGoal = snapshot.goalProgress.find(goal =>
        message.toLowerCase().includes(goal.category.toLowerCase())
    );
    const goal = requestedGoal ||
        [...snapshot.goalProgress]
            .sort((first, second) => first.percentage - second.percentage)[0];

    if (!goal) {
        return "Add a learning goal task first, then I can break it into smaller steps.";
    }

    const steps = {
        Python: ["Review core syntax", "Complete a small coding exercise", "Build a mini script", "Explain the result in notes"],
        SQL: ["Review basic queries", "Practice filters and joins", "Write a multi-table query", "Validate results with sample data"],
        Excel: ["Review formulas", "Clean a sample dataset", "Create a summary table", "Build a simple chart"],
        "Power BI": ["Import a sample dataset", "Clean and model the fields", "Create key visuals", "Build a one-page report"],
        Other: ["Define the exact outcome", "Review one core concept", "Practice a focused exercise", "Review and summarize the result"]
    };

    return `Smart breakdown for ${goal.category} (${goal.percentage}% complete):\n` +
        steps[goal.category].map((step, index) => `${index + 1}. ${step}`).join("\n") +
        "\nAdd these as separate tasks in My Tasks or the Study Planner.";
}

function generateLocalStudySuggestion(message) {
    const normalizedMessage = message.toLowerCase();
    const snapshot = getAssistantDataSnapshot();

    if (
        normalizedMessage.includes("study plan") ||
        normalizedMessage.includes("schedule")
    ) {
        return createStudyPlan(snapshot);
    }

    if (
        normalizedMessage.includes("today") ||
        normalizedMessage.includes("learn next") ||
        normalizedMessage.includes("should i learn")
    ) {
        return recommendNextTask(snapshot);
    }

    if (
        normalizedMessage.includes("progress") ||
        normalizedMessage.includes("analyze") ||
        normalizedMessage.includes("deadline")
    ) {
        return analyzeProgress(snapshot);
    }

    if (
        normalizedMessage.includes("break") ||
        normalizedMessage.includes("goal") ||
        normalizedMessage.includes("smaller")
    ) {
        return breakDownLearningGoal(normalizedMessage, snapshot);
    }

    return "I can help with a study plan, your next learning task, progress insights, or breaking down a learning goal.\n" +
        "Try one of the quick actions, or ask: \"What should I learn today?\"";
}

// Future secure integration point: call a backend endpoint here instead of
// embedding a provider API key in this frontend.
async function requestAssistantSuggestion(message) {
    return generateLocalStudySuggestion(message);
}

function renderAssistantHistory() {
    assistantChat.innerHTML = "";

    if (assistantHistory.length === 0) {
        assistantHistory.push({
            role: "assistant",
            text: "Hello! I'm your local Smart Study Assistant. I can use your tasks, deadlines, goals, streak, and XP to suggest a focused plan."
        });
        saveAssistantHistory();
    }

    assistantHistory.forEach(message => {
        appendAssistantMessage(message.role, message.text, false);
    });

    assistantChat.scrollTop = assistantChat.scrollHeight;
}

function appendAssistantMessage(role, text, shouldScroll = true) {
    const wrapper = document.createElement("div");
    wrapper.className = `chat-message ${role}`;

    const label = document.createElement("span");
    label.className = "chat-label";
    label.textContent = role === "user" ? "You" : "Smart suggestion";

    const bubble = document.createElement("div");
    bubble.className = "chat-bubble";
    bubble.textContent = text;

    wrapper.appendChild(label);
    wrapper.appendChild(bubble);
    assistantChat.appendChild(wrapper);

    if (shouldScroll) {
        assistantChat.scrollTop = assistantChat.scrollHeight;
    }
}

async function sendAssistantMessage(message) {
    const normalizedMessage = message.trim();

    if (!normalizedMessage) {
        assistantInput.setAttribute("aria-invalid", "true");
        assistantInput.focus();
        return;
    }

    assistantInput.removeAttribute("aria-invalid");
    assistantHistory.push({ role: "user", text: normalizedMessage });
    appendAssistantMessage("user", normalizedMessage);
    saveAssistantHistory();
    assistantTyping.hidden = false;
    assistantChat.scrollTop = assistantChat.scrollHeight;

    await new Promise(resolve => window.setTimeout(resolve, 450));

    const response = await requestAssistantSuggestion(normalizedMessage);
    assistantTyping.hidden = true;
    assistantHistory.push({ role: "assistant", text: response });
    appendAssistantMessage("assistant", response);
    saveAssistantHistory();
}

assistantForm.addEventListener("submit", event => {
    event.preventDefault();
    const message = assistantInput.value;
    assistantInput.value = "";
    sendAssistantMessage(message);
});

document.querySelectorAll("[data-assistant-action]").forEach(button => {
    button.addEventListener("click", () => {
        const message = ASSISTANT_QUICK_MESSAGES[button.dataset.assistantAction];

        if (message) {
            sendAssistantMessage(message);
        }
    });
});

clearAssistantHistory.addEventListener("click", () => {
    assistantHistory = [];
    saveAssistantHistory();
    renderAssistantHistory();
});

// Save tasks
function saveTasks() {
    try {
        localStorage.setItem("skilltrackTasks", JSON.stringify(tasks));
    } catch (error) {
        console.warn("SkillTrack could not save tasks.", error);
    }
}

// Add task
function addTask() {
    const name = taskInput.value.trim();

    if (!name) {
        alert("Please enter a task!");
        return;
    }

    if (editingDashboardTaskId !== null) {
        tasks = tasks.map(task =>
            task.id === editingDashboardTaskId
                ? {
                    ...task,
                    name,
                    category: categoryInput.value
                }
                : task
        );
    } else {
        tasks.push({
            id: typeof crypto !== "undefined" && crypto.randomUUID
                ? crypto.randomUUID()
                : `${Date.now()}-${Math.random()}`,
            name,
            category: categoryInput.value,
            completed: false,
            dueDate: null,
            priority: "Medium"
        });
    }

    saveTasks();
    taskInput.value = "";
    resetTaskEdit();

    renderTasks();
}

function startTaskEdit(id) {
    const task = tasks.find(item => item.id === id);

    if (!task) return;

    editingDashboardTaskId = id;
    taskInput.value = task.name;
    categoryInput.value = task.category;
    addButton.textContent = "Save";
    cancelTaskEdit.hidden = false;
    taskInput.focus();
    taskInput.scrollIntoView({ behavior: "smooth", block: "center" });
}

function resetTaskEdit() {
    editingDashboardTaskId = null;
    addButton.textContent = "+ Add";
    cancelTaskEdit.hidden = true;
}

// Delete task
function deleteTask(id) {
    if (editingTaskId === id) {
        resetPlannerForm();
    }

    if (editingDashboardTaskId === id) {
        resetTaskEdit();
    }

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    syncRewards(true);
    renderTasks();
}

// Complete or uncomplete task
function toggleTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            const completed = !task.completed;

            return {
                ...task,
                completed,
                completedAt: completed
                    ? getLocalDateKey(new Date())
                    : null
            };
        }

        return task;
    });

    saveTasks();
    syncRewards(true);
    renderTasks();
}

// Display tasks
function renderTasks() {
    taskList.innerHTML = "";

    let filteredTasks = tasks;

    if (currentFilter === "pending") {
        filteredTasks = tasks.filter(task => !task.completed);
    }

    if (currentFilter === "completed") {
        filteredTasks = tasks.filter(task => task.completed);
    }

    if (searchQuery) {
        filteredTasks = filteredTasks.filter(task =>
            `${task.name} ${task.category}`
                .toLowerCase()
                .includes(searchQuery)
        );
    }

    filteredTasks.forEach(task => {
        const li = document.createElement("li");
        li.className = "task-item";

        if (task.completed) {
            li.classList.add("done");
        }

        if (task.id === editingDashboardTaskId) {
            li.classList.add("editing");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", `Mark ${task.name} as ${task.completed ? "pending" : "completed"}`);

        checkbox.addEventListener("change", () => {
            toggleTask(task.id);
        });

        const info = document.createElement("div");
        info.className = "task-info";

        const name = document.createElement("span");
        name.className = "task-name";
        name.textContent = task.name;

        const category = document.createElement("span");
        category.className = "task-category";
        const dueDateKey = getTaskDueDateKey(task);
        category.textContent = dueDateKey
            ? `${task.category} · ${getTaskPriority(task)} · Due ${formatDateKey(dueDateKey)}`
            : task.category;

        info.appendChild(name);
        info.appendChild(category);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "edit-button";
        editButton.textContent = "✎";
        editButton.title = "Edit task";
        editButton.setAttribute("aria-label", `Edit ${task.name}`);
        editButton.addEventListener("click", () => {
            startTaskEdit(task.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-button";
        deleteButton.textContent = "×";
        deleteButton.title = "Delete task";
        deleteButton.setAttribute("aria-label", `Delete ${task.name}`);

        deleteButton.addEventListener("click", () => {
            deleteTask(task.id);
        });

        li.appendChild(checkbox);
        li.appendChild(info);
        actions.appendChild(editButton);
        actions.appendChild(deleteButton);
        li.appendChild(actions);

        taskList.appendChild(li);
    });

    const noTasksMessage = searchQuery
        ? "No tasks match your search."
        : currentFilter === "pending"
            ? "No pending tasks."
            : currentFilter === "completed"
                ? "No completed tasks."
                : "No tasks yet. Add your first learning task!";

    emptyMessage.textContent = noTasksMessage;
    emptyMessage.style.display = filteredTasks.length === 0 ? "block" : "none";

    updateDashboard();
}

// Update statistics and progress
function updateDashboard() {
    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalTasks").textContent = total;

    document.getElementById("completedTasks").textContent = completed;

    document.getElementById("completionRate").textContent =
        percentage + "%";

    document.getElementById("circlePercentage").textContent =
        percentage + "%";

    document.getElementById("progressCircle").style.background =
        `conic-gradient(var(--primary) ${percentage * 3.6}deg, var(--progress-track) 0deg)`;

    document.getElementById("streakCount").textContent =
        calculateStreak() + " 🔥";

    updateWeeklyChart();
    updateGoalProgress();
    updateGamification();
}

// Keep each learning goal aligned with its real task completion rate
function updateGoalProgress() {
    document.querySelectorAll(".goal-card").forEach(card => {
        const category = card.dataset.category;
        const categoryTasks = tasks.filter(task => task.category === category);
        const completedTasks = categoryTasks.filter(task => task.completed).length;
        const percentage = categoryTasks.length === 0
            ? 0
            : Math.round((completedTasks / categoryTasks.length) * 100);
        const progress = card.querySelector(".goal-progress");
        const progressBar = card.querySelector(".goal-progress-bar");
        const progressValue = card.querySelector(".goal-progress-value");
        const status = card.querySelector(".goal-status");

        progressBar.style.width = `${percentage}%`;
        progressValue.textContent = `${percentage}%`;
        progress.setAttribute("aria-valuenow", percentage);
        status.textContent = percentage === 100
            ? "COMPLETED"
            : "IN PROGRESS";
    });
}

// Build a local calendar date key so chart dates are not affected by UTC offsets
function getLocalDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function parseLocalDateKey(dateKey) {
    if (
        typeof dateKey !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)
    ) return null;

    const date = new Date(`${dateKey}T00:00:00`);

    if (
        Number.isNaN(date.getTime()) ||
        getLocalDateKey(date) !== dateKey
    ) return null;

    return date;
}

function getTaskDueDateKey(task) {
    return parseLocalDateKey(task.dueDate)
        ? task.dueDate
        : null;
}

function getTaskPriority(task) {
    return ["High", "Medium", "Low"].includes(task.priority)
        ? task.priority
        : "Medium";
}

function formatDateKey(dateKey) {
    const date = parseLocalDateKey(dateKey);

    return date
        ? date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
        })
        : "No due date";
}

// Accept legacy date strings without changing the stored task data
function getTaskCompletionKey(task) {
    if (
        !task.completed ||
        typeof task.completedAt !== "string"
    ) return null;

    const match = task.completedAt.match(/^(\d{4}-\d{2}-\d{2})(?:T.*)?$/);

    if (!match) return null;

    const date = new Date(`${match[1]}T00:00:00`);

    if (
        Number.isNaN(date.getTime()) ||
        getLocalDateKey(date) !== match[1]
    ) return null;

    return match[1];
}

// Display completed tasks from today and the six preceding days
function updateWeeklyChart() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const days = [];

    for (let offset = 6; offset >= 0; offset--) {
        const date = new Date(today);
        date.setDate(today.getDate() - offset);

        days.push({
            key: getLocalDateKey(date),
            label: date.toLocaleDateString("en-US", { weekday: "short" }),
            isToday: offset === 0
        });
    }

    if (!renderPlanner) {
        const todayKey = getLocalDateKey(new Date());
        let selectedPlannerDate = todayKey;
        let calendarCursor = new Date(
            new Date().getFullYear(),
            new Date().getMonth(),
            1
        );

        plannerDueDate.value = selectedPlannerDate;

        function updatePlanner() {
            renderCalendar();
            renderSelectedDateTasks();
            renderDeadlineLists();
        }

        function renderCalendar() {
        const year = calendarCursor.getFullYear();
        const month = calendarCursor.getMonth();
        const firstDay = new Date(year, month, 1);
        const firstVisibleDay = new Date(year, month, 1 - firstDay.getDay());
        const today = parseLocalDateKey(todayKey);

        calendarMonthLabel.textContent = calendarCursor.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric"
        });

        calendarGrid.innerHTML = "";

        for (let index = 0; index < 42; index++) {
            const date = new Date(firstVisibleDay);
            date.setDate(firstVisibleDay.getDate() + index);
            const dateKey = getLocalDateKey(date);
            const dayTasks = tasks.filter(task =>
                getTaskDueDateKey(task) === dateKey
            );
            const incompleteTasks = dayTasks.filter(task => !task.completed);
            const dayButton = document.createElement("button");

            dayButton.type = "button";
            dayButton.className = "calendar-day";
            dayButton.setAttribute("role", "gridcell");
            dayButton.setAttribute("aria-selected", String(dateKey === selectedPlannerDate));
            dayButton.setAttribute(
                "aria-label",
                `${date.toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                    year: "numeric"
                })}, ${dayTasks.length} scheduled task${dayTasks.length === 1 ? "" : "s"}`
            );

            if (date.getMonth() !== month) {
                dayButton.classList.add("outside-month");
                }

            if (dateKey === todayKey) {
                dayButton.classList.add("today");
            }

            if (dateKey === selectedPlannerDate) {
                dayButton.classList.add("selected");
            }

            if (
                incompleteTasks.length > 0 &&
                today &&
                date < today
            ) {
                dayButton.classList.add("overdue");
            }

            const dayNumber = document.createElement("span");
            dayNumber.className = "calendar-day-number";
            dayNumber.textContent = date.getDate();
            dayButton.appendChild(dayNumber);

            if (dayTasks.length > 0) {
                const dots = document.createElement("span");
                dots.className = "calendar-day-dots";

                dayTasks.slice(0, 3).forEach(task => {
                    const dot = document.createElement("span");
                    dot.className = `calendar-task-dot priority-${getTaskPriority(task).toLowerCase()}`;
                    dots.appendChild(dot);
                });

                dayButton.appendChild(dots);

                const count = document.createElement("span");
                count.className = "calendar-task-count";
                count.textContent = `${dayTasks.length} task${dayTasks.length === 1 ? "" : "s"}`;
                dayButton.appendChild(count);
            }

            dayButton.addEventListener("click", () => {
                selectPlannerDate(dateKey);
            });

            calendarGrid.appendChild(dayButton);
        }
    }

        function selectPlannerDate(dateKey) {
        const date = parseLocalDateKey(dateKey);

        if (!date) return;

        selectedPlannerDate = dateKey;
        calendarCursor = new Date(date.getFullYear(), date.getMonth(), 1);

        if (editingTaskId !== null) {
            resetPlannerForm();
        } else {
            plannerDueDate.value = dateKey;
            }

        updatePlanner();
    }

        function getPlannerTasksForDate(dateKey) {
        const priorityRank = { High: 0, Medium: 1, Low: 2 };

        return tasks
            .filter(task => getTaskDueDateKey(task) === dateKey)
            .sort((first, second) =>
                priorityRank[getTaskPriority(first)] -
                priorityRank[getTaskPriority(second)] ||
                first.name.localeCompare(second.name)
            );
        }

        function renderSelectedDateTasks() {
        const date = parseLocalDateKey(selectedPlannerDate);
        const dateTasks = getPlannerTasksForDate(selectedPlannerDate);

        selectedDateLabel.textContent = date
            ? date.toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric"
            })
            : "Selected date";
        selectedDateTaskCount.textContent =
            `${dateTasks.length} task${dateTasks.length === 1 ? "" : "s"}`;
        scheduledTaskList.innerHTML = "";
        scheduledTaskEmpty.hidden = dateTasks.length !== 0;

        dateTasks.forEach(task => {
            const priority = getTaskPriority(task);
            const item = document.createElement("article");
            item.className = `scheduled-task-item priority-${priority.toLowerCase()}`;

            if (task.completed) {
                item.classList.add("completed");
                }

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.className = "scheduled-task-check";
            checkbox.checked = task.completed;
            checkbox.setAttribute("aria-label", `Mark ${task.name} as ${task.completed ? "pending" : "completed"}`);
            checkbox.addEventListener("change", () => {
                toggleTask(task.id);
            });

            const copy = document.createElement("div");
            copy.className = "scheduled-task-copy";

            const name = document.createElement("strong");
            name.className = "scheduled-task-name";
            name.textContent = task.name;

            const meta = document.createElement("span");
            meta.className = "scheduled-task-meta";
            meta.innerHTML = "";

            const category = document.createElement("span");
            category.textContent = task.category;

            const priorityLabel = document.createElement("span");
            priorityLabel.className = `priority-badge priority-${priority.toLowerCase()}`;
            priorityLabel.textContent = `${priority} priority`;

            meta.appendChild(category);
            meta.appendChild(priorityLabel);
            copy.appendChild(name);
            copy.appendChild(meta);

            const actions = document.createElement("div");
            actions.className = "scheduled-task-actions";

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.textContent = "✎";
            editButton.title = "Edit task";
            editButton.setAttribute("aria-label", `Edit ${task.name}`);
            editButton.addEventListener("click", () => {
                startPlannerEdit(task.id);
            });

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "scheduled-delete";
            deleteButton.textContent = "×";
            deleteButton.title = "Delete task";
            deleteButton.setAttribute("aria-label", `Delete ${task.name}`);
            deleteButton.addEventListener("click", () => {
                deleteTask(task.id);
            });

            actions.appendChild(editButton);
            actions.appendChild(deleteButton);
            item.appendChild(checkbox);
            item.appendChild(copy);
            item.appendChild(actions);
            scheduledTaskList.appendChild(item);
        });
    }

        function renderDeadlineLists() {
        const today = parseLocalDateKey(todayKey);
        const upcomingLimit = new Date(today);
        upcomingLimit.setDate(upcomingLimit.getDate() + 7);
        const upcomingLimitKey = getLocalDateKey(upcomingLimit);

        const overdue = tasks
            .filter(task =>
                !task.completed &&
                getTaskDueDateKey(task) &&
                getTaskDueDateKey(task) < todayKey
            )
            .sort((first, second) =>
                getTaskDueDateKey(first).localeCompare(getTaskDueDateKey(second))
            );
        const upcoming = tasks
            .filter(task =>
                !task.completed &&
                getTaskDueDateKey(task) &&
                getTaskDueDateKey(task) >= todayKey &&
                getTaskDueDateKey(task) <= upcomingLimitKey
            )
            .sort((first, second) =>
                getTaskDueDateKey(first).localeCompare(getTaskDueDateKey(second))
            );

        renderDeadlineList(overdue, overdueTaskList, overdueTaskEmpty);
        renderDeadlineList(upcoming, upcomingTaskList, upcomingTaskEmpty);
        }

        function renderDeadlineList(taskItems, container, emptyMessage) {
        container.innerHTML = "";
        emptyMessage.hidden = taskItems.length !== 0;

        taskItems.slice(0, 5).forEach(task => {
            const item = document.createElement("div");
            item.className = "deadline-item";

            const name = document.createElement("strong");
            name.textContent = task.name;

            const date = document.createElement("span");
            date.textContent = `${formatDateKey(task.dueDate)} · ${getTaskPriority(task)} priority`;

            item.appendChild(name);
            item.appendChild(date);
            container.appendChild(item);
        });
        }

        function startPlannerEdit(id) {
        const task = tasks.find(item => item.id === id);

        if (!task) return;

        editingTaskId = id;
        plannerTaskName.value = task.name;
        plannerCategory.value = task.category;
        plannerPriority.value = getTaskPriority(task);
        plannerDueDate.value = getTaskDueDateKey(task) || selectedPlannerDate;
        plannerFormTitle.textContent = "Edit scheduled task";
        plannerSubmitButton.textContent = "Save changes";
        cancelPlannerEdit.hidden = false;

        if (typeof plannerTaskForm.scrollIntoView === "function") {
            plannerTaskForm.scrollIntoView({ behavior: "smooth", block: "center" });
            }

        plannerTaskName.focus();
    }

        function resetPlannerForm() {
        editingTaskId = null;
        plannerTaskForm.reset();
        plannerDueDate.value = selectedPlannerDate;
        plannerPriority.value = "Medium";
        plannerFormTitle.textContent = "Schedule a task";
        plannerSubmitButton.textContent = "Add to planner";
        cancelPlannerEdit.hidden = true;
        }

        function submitPlannerTask(event) {
        event.preventDefault();

        const name = plannerTaskName.value.trim();
        const dueDate = plannerDueDate.value;

        if (!name || !parseLocalDateKey(dueDate)) {
            alert("Please enter a task name and a valid due date.");
            return;
            }

        if (editingTaskId !== null) {
            tasks = tasks.map(task =>
                task.id === editingTaskId
                    ? {
                        ...task,
                        name,
                        category: plannerCategory.value,
                        dueDate,
                        priority: plannerPriority.value
                    }
                    : task
            );
        } else {
            tasks.push({
                id: typeof crypto !== "undefined" && crypto.randomUUID
                    ? crypto.randomUUID()
                    : `${Date.now()}-${Math.random()}`,
                name,
                category: plannerCategory.value,
                completed: false,
                dueDate,
                priority: plannerPriority.value
            });
        }

        selectedPlannerDate = dueDate;
        calendarCursor = new Date(
            parseLocalDateKey(dueDate).getFullYear(),
            parseLocalDateKey(dueDate).getMonth(),
            1
        );
        saveTasks();
        syncRewards(true);
        resetPlannerForm();
        renderTasks();
    }

        function changeCalendarMonth(offset) {
        calendarCursor = new Date(
            calendarCursor.getFullYear(),
            calendarCursor.getMonth() + offset,
            1
        );
        selectedPlannerDate = getLocalDateKey(calendarCursor);
        plannerDueDate.value = selectedPlannerDate;

        if (editingTaskId !== null) {
            resetPlannerForm();
        }

        updatePlanner();
        }

        plannerTaskForm.addEventListener("submit", submitPlannerTask);
        cancelPlannerEdit.addEventListener("click", resetPlannerForm);
        previousMonthButton.addEventListener("click", () => changeCalendarMonth(-1));
        nextMonthButton.addEventListener("click", () => changeCalendarMonth(1));
        renderPlanner = updatePlanner;
    }

    renderPlanner();

    const countsByDay = new Map();

    tasks.forEach(task => {
        const key = getTaskCompletionKey(task);

        if (key && days.some(day => day.key === key)) {
            countsByDay.set(key, (countsByDay.get(key) || 0) + 1);
        }
    });

    const counts = days.map(day => countsByDay.get(day.key) || 0);
    const maxCount = Math.max(...counts, 1);
    const total = counts.reduce((sum, count) => sum + count, 0);

    weeklyChart.innerHTML = "";

    days.forEach((day, index) => {
        const count = counts[index];
        const dayElement = document.createElement("div");
        dayElement.className = "chart-day";

        if (day.isToday) {
            dayElement.classList.add("current");
        }

        const barTrack = document.createElement("div");
        barTrack.className = "chart-bar-track";

        const bar = document.createElement("div");
        bar.className = "chart-bar";
        bar.style.height = `${Math.max((count / maxCount) * 100, count > 0 ? 8 : 3)}%`;
        bar.setAttribute("aria-hidden", "true");
        bar.setAttribute("aria-label", `${count} tasks`);

        const value = document.createElement("span");
        value.className = "chart-value";
        value.textContent = count;

        const label = document.createElement("span");
        label.className = "chart-label";
        label.textContent = day.isToday ? "Today" : day.label;

        bar.appendChild(value);
        barTrack.appendChild(bar);
        dayElement.appendChild(barTrack);
        dayElement.appendChild(label);
        weeklyChart.appendChild(dayElement);
    });

    weeklyTotal.textContent = total;
    weeklyEmptyMessage.hidden = total !== 0;
    weeklyChart.hidden = false;
    weeklyChart.setAttribute(
        "aria-label",
        `Tasks completed over the last seven days. ${days
            .map((day, index) => `${day.isToday ? "Today" : day.label}: ${counts[index]}`)
            .join(", ")}. Total: ${total}.`
    );
}

// Track consecutive days with completed tasks
function calculateStreak() {
    const activeDays = [
        ...new Set(
            tasks
                .filter(task => task.completed)
                .map(task => getTaskCompletionKey(task))
                .filter(Boolean)
        )
    ].sort().reverse();

    if (activeDays.length === 0) return 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const latest = parseLocalDateKey(activeDays[0]);

    if (latest < yesterday) return 0;

    let streak = 0;
    let expected = new Date(latest);

    for (const day of activeDays) {
        const date = parseLocalDateKey(day);

        if (date.getTime() !== expected.getTime()) break;

        streak++;
        expected.setDate(expected.getDate() - 1);
    }

    return streak;
}

    function applySettings() {
        profileName.textContent = settings.profile.name;
        profileNameInput.value = settings.profile.name;
        profileEmailInput.value = settings.profile.email;
        weeklyReminderSetting.checked = settings.weeklyReminders;
        compactTasksSetting.checked = settings.compactTasks;
        voiceGuideSetting.checked = settings.voiceGuideEnabled;
        document.body.classList.toggle("compact-tasks", settings.compactTasks);
        notificationDot.hidden = !settings.weeklyReminders;
        notificationMessage.textContent = settings.weeklyReminders
            ? "Complete a task to update your weekly learning activity."
            : "Weekly reminders are off. You can enable them in Profile & Settings.";

        const avatar = document.querySelector(".avatar");
        const initials = settings.profile.name
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map(word => word.charAt(0).toUpperCase())
            .join("") || "AS";

        avatar.textContent = initials;
    }

    function setSettingsStatus(element, message) {
        element.textContent = message;
        window.setTimeout(() => {
            if (element.textContent === message) {
                element.textContent = "";
            }
        }, 2500);
    }

    function downloadData(filename, content, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 0);
    }

    function csvCell(value) {
        let text = value === null || typeof value === "undefined"
            ? ""
            : String(value);

        if (/^[=+\-@]/.test(text)) {
            text = `'${text}`;
        }

        return `"${text.replace(/"/g, '""')}"`;
    }

    function exportTasksAsJson() {
        const exportData = {
            exportedAt: new Date().toISOString(),
            version: 1,
            profile: settings.profile,
            preferences: {
                weeklyReminders: settings.weeklyReminders,
                compactTasks: settings.compactTasks,
                voiceGuideEnabled: settings.voiceGuideEnabled,
                voiceGuideMuted: settings.voiceGuideMuted,
                theme: localStorage.getItem("skilltrackTheme") || "light"
            },
            tasks,
            rewards,
            assistantHistory
        };

        downloadData(
            "skilltrack-data.json",
            JSON.stringify(exportData, null, 2),
            "application/json"
        );
        setSettingsStatus(exportStatus, "JSON export downloaded.");
    }

    function exportTasksAsCsv() {
        const headers = [
            "id",
            "name",
            "category",
            "completed",
            "completedAt",
            "dueDate",
            "priority",
            "xpAwarded"
        ];
        const rows = tasks.map(task =>
            headers.map(header => csvCell(task[header])).join(",")
        );
        const csv = [headers.map(csvCell).join(","), ...rows].join("\r\n");

        downloadData(
            "skilltrack-tasks.csv",
            `\uFEFF${csv}`,
            "text/csv;charset=utf-8"
        );
        setSettingsStatus(exportStatus, "CSV export downloaded.");
    }

    profileSettingsForm.addEventListener("submit", event => {
        event.preventDefault();

        const name = profileNameInput.value.trim();

        if (!name) {
            profileSaveStatus.textContent = "Enter a display name.";
            return;
        }

        settings.profile.name = name;
        settings.profile.email = profileEmailInput.value.trim();
        saveSettings();
        applySettings();
        setSettingsStatus(profileSaveStatus, "Profile saved.");
    });

    weeklyReminderSetting.addEventListener("change", () => {
        settings.weeklyReminders = weeklyReminderSetting.checked;
        saveSettings();
        applySettings();
        setSettingsStatus(settingsSaveStatus, "Preference saved.");
    });

    compactTasksSetting.addEventListener("change", () => {
        settings.compactTasks = compactTasksSetting.checked;
        saveSettings();
        applySettings();
        setSettingsStatus(settingsSaveStatus, "Preference saved.");
    });

    voiceGuideSetting.addEventListener("change", () => {
        settings.voiceGuideEnabled = voiceGuideSetting.checked;
        saveSettings();
        applySettings();

        if (typeof voiceGuide !== "undefined") {
            voiceGuide.applyPreferences();
        }

        setSettingsStatus(
            settingsSaveStatus,
            settings.voiceGuideEnabled
                ? "Voice Guide enabled."
                : "Voice Guide disabled."
        );
    });

    exportJsonButton.addEventListener("click", exportTasksAsJson);
    exportCsvButton.addEventListener("click", exportTasksAsCsv);

    document.querySelector("[data-profile-settings]").addEventListener("click", () => {
        navigateToSection("settings");
    });

    cancelTaskEdit.addEventListener("click", () => {
        taskInput.value = "";
        resetTaskEdit();
    });

// Filter buttons
document.querySelectorAll(".filter-button").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".filter-button").forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        renderTasks();
    });
});

// Task search works alongside the active status filter
taskSearch.addEventListener("input", event => {
    searchQuery = event.target.value.trim().toLowerCase();
    renderTasks();
});

function setActiveSection(sectionId) {
    document.querySelectorAll(".nav-link").forEach(item => {
        item.classList.toggle("active", item.hash === `#${sectionId}`);
    });
}

function handleSectionNavigation(sectionId) {
    const normalizedId = sectionId === "dashboard" ? "overview" : sectionId;

    if (!VOICE_NARRATIONS[normalizedId]) return;

    setActiveSection(normalizedId);

    if (typeof voiceGuide !== "undefined") {
        voiceGuide.onSectionOpened(normalizedId);
    }
}

function navigateToSection(sectionId) {
    const nextHash = `#${sectionId}`;

    if (window.location.hash === nextHash) {
        handleSectionNavigation(sectionId);
        document.getElementById(sectionId)?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
        return;
    }

    window.location.hash = nextHash;
}

// Keep navigation feedback aligned with the selected section.
document.querySelectorAll(".nav-link, .welcome-action").forEach(link => {
    link.addEventListener("click", () => {
        handleSectionNavigation(link.hash.slice(1));
    });
});

window.addEventListener("hashchange", () => {
    if (!dashboardHashes.includes(window.location.hash)) return;

    handleSectionNavigation(window.location.hash.slice(1));
});

// Add task button
addButton.addEventListener("click", addTask);

// Add task by pressing Enter
taskInput.addEventListener("keypress", event => {
    if (event.key === "Enter") {
        addTask();
    }
});

// Dark mode
const themeButton = document.getElementById("themeButton");

function applyTheme(darkMode) {
    document.body.classList.toggle("dark", darkMode);
    themeButton.textContent = darkMode ? "☀️" : "🌙";
    landingThemeButton.textContent = darkMode ? "☀️" : "🌙";
    themeButton.setAttribute(
        "aria-label",
        darkMode ? "Switch to light mode" : "Switch to dark mode"
    );
    landingThemeButton.setAttribute(
        "aria-label",
        darkMode ? "Switch to light mode" : "Switch to dark mode"
    );
}

function toggleTheme() {
    const darkMode = !document.body.classList.contains("dark");
    applyTheme(darkMode);

    try {
        localStorage.setItem("skilltrackTheme", darkMode ? "dark" : "light");
    } catch (error) {
        console.warn("SkillTrack could not save the selected theme.", error);
    }
}

themeButton.addEventListener("click", toggleTheme);
landingThemeButton.addEventListener("click", toggleTheme);

// Restore saved theme
try {
    applyTheme(localStorage.getItem("skilltrackTheme") === "dark");
} catch (error) {
    console.warn("SkillTrack could not load the selected theme.", error);
    applyTheme(false);
}

// Motivational quotes
const quotes = [
    "Success is the sum of small efforts repeated every day.",
    "Your future is created by what you do today.",
    "Don't stop when you're tired. Stop when you're done.",
    "Every expert was once a beginner.",
    "Small progress is still progress.",
    "Dream big. Start small. Act now."
];

document.getElementById("quoteButton").addEventListener("click", () => {
    const randomQuote = quotes[
        Math.floor(Math.random() * quotes.length)
    ];

    document.getElementById("quoteText").textContent = randomQuote;
});

// Top navigation context
const currentDate = document.getElementById("currentDate");
const greeting = document.getElementById("greeting");
const now = new Date();

currentDate.textContent = now.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
});

const hour = now.getHours();
greeting.textContent = hour < 12
    ? "GOOD MORNING!"
    : hour < 18
        ? "GOOD AFTERNOON!"
        : "GOOD EVENING!";

// Notification popover
const notificationButton = document.getElementById("notificationButton");
const notificationPanel = document.getElementById("notificationPanel");
const notificationDot = document.getElementById("notificationDot");
const notificationMessage = document.getElementById("notificationMessage");

notificationButton.addEventListener("click", () => {
    const isOpen = !notificationPanel.hidden;
    notificationPanel.hidden = isOpen;
    notificationButton.setAttribute("aria-expanded", String(!isOpen));
});

document.addEventListener("click", event => {
    if (
        !notificationPanel.hidden &&
        !notificationPanel.contains(event.target) &&
        !notificationButton.contains(event.target)
    ) {
        notificationPanel.hidden = true;
        notificationButton.setAttribute("aria-expanded", "false");
    }
});

// First dashboard render
applySettings();
syncRewards(false);
renderTasks();
renderAssistantHistory();

const dashboardHashes = [
    "#dashboard",
    "#overview",
    "#tasks",
    "#planner",
    "#goals",
    "#progress",
    "#achievements",
    "#assistant",
    "#settings"
];

const VOICE_NARRATIONS = {
    welcome: "Welcome to SkillTrack, your student learning and productivity dashboard. You can organize your tasks, plan your studies, track weekly progress, set learning goals, earn experience points and achievements, and get helpful study suggestions. Use the navigation to explore each section.",
    overview: "This dashboard gives you a quick overview of your learning activity. Review your total tasks, completed tasks, completion rate, current streak, experience points, learning level, and achievements. The weekly activity chart shows the tasks you completed over the last seven days.",
    tasks: "In My Learning Tasks, you can add a task, choose its category, edit it, filter tasks by all, pending or completed, mark tasks as complete, and delete tasks you no longer need. Your task list is saved in this browser.",
    progress: "The Learning Progress section shows your overall completion percentage and weekly learning activity. The chart visualizes completed tasks across the last seven days, helping you monitor your progress and consistency.",
    planner: "The Study Planner helps you organize scheduled learning. Move between months, select a date, add tasks with a category and priority, edit scheduled tasks, and review overdue and upcoming deadlines.",
    achievements: "The Achievements section rewards your learning progress. Complete tasks to earn ten experience points, move through learning levels, maintain a streak, and unlock badges for milestones such as your first task, ten completed tasks, fifty completed tasks, consistency, and completed learning goals.",
    assistant: "The Study Assistant provides local study suggestions based on your SkillTrack data. You can request a study plan, ask what to learn next, analyze your progress, or break a learning goal into manageable steps.",
    goals: "My Learning Goals organizes your learning by Python, SQL, Power BI, and Excel. Each goal shows its completion percentage, which updates as you complete tasks in that category.",
    settings: "Profile and Settings lets you personalize your display name, manage weekly reminders and compact task cards, export your learning data, and enable or disable the Voice Guide. Your preferences are saved in this browser."
};

const voiceGuide = {
    supported: (
        "speechSynthesis" in window &&
        "SpeechSynthesisUtterance" in window &&
        typeof window.speechSynthesis.speak === "function"
    ),
    activeUtterance: null,
    currentKey: null,
    lastNarratedKey: null,
    speechToken: 0,
    state: "idle",
    speechStarted: false,
    welcomeShown: false,
    elements: {
        widget: document.getElementById("voiceGuide"),
        status: document.getElementById("voiceGuideStatus"),
        transcript: document.getElementById("voiceGuideTranscript"),
        panel: document.getElementById("voiceGuidePanel"),
        togglePanel: document.getElementById("voiceGuideTogglePanel"),
        play: document.getElementById("voiceGuidePlay"),
        pause: document.getElementById("voiceGuidePause"),
        stop: document.getElementById("voiceGuideStop"),
        replay: document.getElementById("voiceGuideReplay"),
        mute: document.getElementById("voiceGuideMute")
    },

    initialize() {
        this.elements.togglePanel.addEventListener("click", () => {
            const collapsed = this.elements.panel.classList.toggle("collapsed");
            this.elements.togglePanel.textContent = collapsed ? "+" : "−";
            this.elements.togglePanel.setAttribute(
                "aria-label",
                collapsed ? "Expand voice guide" : "Minimize voice guide"
            );
            this.elements.togglePanel.setAttribute(
                "aria-expanded",
                String(!collapsed)
            );
        });

        this.elements.play.addEventListener("click", () => {
            if (this.state === "paused") {
                this.resume();
            } else {
                this.replay();
            }
        });
        this.elements.pause.addEventListener("click", () => {
            if (this.state === "paused") {
                this.resume();
            } else {
                this.pause();
            }
        });
        this.elements.stop.addEventListener("click", () => this.stop());
        this.elements.replay.addEventListener("click", () => this.replay());
        this.elements.mute.addEventListener("click", () => this.toggleMute());

        window.addEventListener("beforeunload", () => {
            if (this.supported) {
                try {
                    window.speechSynthesis.cancel();
                } catch (error) {
                    console.warn("SkillTrack Voice Guide could not clean up speech.", error);
                }
            }
        });

        this.applyPreferences();
        this.setTranscript(VOICE_NARRATIONS.welcome);
        this.welcomeShown = true;
        this.speak("welcome");
    },

    getPreferredVoice() {
        if (!this.supported) return null;

        const voices = window.speechSynthesis.getVoices();
        const preferredNames = [
            "samantha",
            "google uk english female",
            "microsoft zira",
            "female"
        ];

        return voices.find(voice =>
            preferredNames.some(name => voice.name.toLowerCase().includes(name))
        ) ||
            voices.find(voice =>
                voice.lang.toLowerCase().startsWith("en-in")
            ) ||
            voices.find(voice =>
                voice.lang.toLowerCase().startsWith("en")
            ) ||
            null;
    },

    setTranscript(text) {
        this.elements.transcript.textContent = text;
    },

    setStatus(text) {
        this.elements.status.textContent = text;
    },

    updateControls() {
        const disabled = !settings.voiceGuideEnabled || !this.supported;
        const hasNarration = Boolean(this.currentKey);
        const isSpeaking = this.state === "speaking";
        const isPaused = this.state === "paused";

        this.elements.widget.classList.toggle("disabled", disabled);
        this.elements.widget.classList.toggle("speaking", isSpeaking);
        this.elements.play.disabled = disabled || isSpeaking || settings.voiceGuideMuted;
        this.elements.pause.disabled = disabled || (!isSpeaking && !isPaused);
        this.elements.stop.disabled = disabled || (!isSpeaking && !isPaused);
        this.elements.replay.disabled = disabled || !hasNarration || settings.voiceGuideMuted;
        this.elements.mute.disabled = disabled;
        this.elements.pause.textContent = isPaused
            ? "▶ Resume"
            : "Ⅱ Pause";
        this.elements.pause.setAttribute(
            "aria-label",
            isPaused ? "Resume narration" : "Pause narration"
        );
        this.elements.mute.textContent = settings.voiceGuideMuted
            ? "🔇 Unmute"
            : "🔊 Mute";
        this.elements.mute.setAttribute(
            "aria-label",
            settings.voiceGuideMuted ? "Unmute narration" : "Mute narration"
        );
        this.elements.mute.setAttribute(
            "aria-pressed",
            String(settings.voiceGuideMuted)
        );
    },

    stop(showStatus = true) {
        this.speechToken++;
        this.activeUtterance = null;
        this.state = "idle";

        if (this.supported) {
            try {
                window.speechSynthesis.cancel();
            } catch (error) {
                console.warn("SkillTrack Voice Guide could not stop speech.", error);
            }
        }

        if (showStatus) {
            this.setStatus(
                settings.voiceGuideMuted
                    ? "Muted"
                    : settings.voiceGuideEnabled
                        ? "Stopped"
                        : "Voice Guide disabled"
            );
        }

        this.updateControls();
    },

    speak(key, force = false) {
        const narration = VOICE_NARRATIONS[key];

        if (!narration) return;

        this.currentKey = key;
        this.setTranscript(narration);

        if (!settings.voiceGuideEnabled) {
            this.setStatus("Voice Guide disabled");
            this.updateControls();
            return;
        }

        if (!this.supported) {
            this.setStatus("Speech is unavailable in this browser. The transcript is shown below.");
            this.updateControls();
            return;
        }

        if (settings.voiceGuideMuted) {
            this.setStatus("Muted");
            this.updateControls();
            return;
        }

        if (!force && this.activeUtterance && this.currentKey === key) {
            return;
        }

        this.stop(false);
        const token = ++this.speechToken;
        const utterance = new SpeechSynthesisUtterance(narration);
        const voice = this.getPreferredVoice();

        utterance.lang = voice?.lang || "en-IN";
        utterance.rate = 0.92;
        utterance.pitch = 1.05;
        utterance.volume = 1;

        if (voice) {
            utterance.voice = voice;
        }

        utterance.onstart = () => {
            if (token !== this.speechToken) return;
            this.speechStarted = true;
            this.state = "speaking";
            this.setStatus("Speaking");
            this.updateControls();
        };

        utterance.onend = () => {
            if (token !== this.speechToken) return;
            this.activeUtterance = null;
            this.state = "idle";
            this.setStatus("Finished");
            this.updateControls();
        };

        utterance.onerror = event => {
            if (
                token !== this.speechToken ||
                event.error === "canceled" ||
                event.error === "interrupted"
            ) {
                return;
            }

            this.activeUtterance = null;
            this.state = "idle";
            this.setStatus("Narration could not be played. Use Replay to try again.");
            console.warn("SkillTrack Voice Guide could not play narration.", event.error);
            this.updateControls();
        };

        this.activeUtterance = utterance;
        this.state = "speaking";
        this.speechStarted = false;
        this.setStatus("Preparing narration");
        this.updateControls();

        try {
            window.speechSynthesis.speak(utterance);
        } catch (error) {
            this.activeUtterance = null;
            this.state = "idle";
            this.setStatus("Narration could not be played. Use Replay to try again.");
            console.warn("SkillTrack Voice Guide could not play narration.", error);
            this.updateControls();
        }
    },

    pause() {
        if (
            !this.supported ||
            this.state !== "speaking"
        ) {
            return;
        }

        try {
            window.speechSynthesis.pause();
            this.state = "paused";
            this.setStatus("Paused");
            this.updateControls();
        } catch (error) {
            this.setStatus("Narration could not be paused.");
            console.warn("SkillTrack Voice Guide could not pause narration.", error);
        }
    },

    resume() {
        if (
            !this.supported ||
            this.state !== "paused"
        ) {
            return;
        }

        try {
            window.speechSynthesis.resume();
            this.state = "speaking";
            this.setStatus("Speaking");
            this.updateControls();
        } catch (error) {
            this.setStatus("Narration could not be resumed.");
            console.warn("SkillTrack Voice Guide could not resume narration.", error);
        }
    },

    replay() {
        if (!this.currentKey || !settings.voiceGuideEnabled) return;
        this.speak(this.currentKey, true);
    },

    toggleMute() {
        settings.voiceGuideMuted = !settings.voiceGuideMuted;
        saveSettings();
        applySettings();

        if (settings.voiceGuideMuted) {
            this.stop(false);
            this.setStatus("Muted");
        } else if (this.currentKey) {
            this.speak(this.currentKey, true);
        }

        this.updateControls();
    },

    applyPreferences() {
        this.updateControls();

        if (!settings.voiceGuideEnabled) {
            this.stop(false);
            this.setStatus("Voice Guide disabled");
            return;
        }

        if (settings.voiceGuideMuted) {
            this.stop(false);
            this.setStatus("Muted");
            return;
        }

        if (
            this.currentKey &&
            this.lastNarratedKey === this.currentKey
        ) {
            this.speak(this.currentKey, true);
        }
    },

    onDashboardOpened() {
        if (!this.welcomeShown) {
            this.welcomeShown = true;
            this.lastNarratedKey = "welcome";
            this.speak("welcome");
            return;
        }

        if (
            this.currentKey === "welcome" &&
            !this.speechStarted &&
            settings.voiceGuideEnabled &&
            !settings.voiceGuideMuted
        ) {
            this.speak("welcome", true);
        }
    },

    onSectionOpened(sectionId) {
        if (!VOICE_NARRATIONS[sectionId]) return;

        this.currentKey = sectionId;
        this.setTranscript(VOICE_NARRATIONS[sectionId]);

        if (this.lastNarratedKey === sectionId) {
            if (!settings.voiceGuideEnabled) {
                this.setStatus("Voice Guide disabled");
            }
            this.updateControls();
            return;
        }

        this.lastNarratedKey = sectionId;
        this.speak(sectionId);
    },

    onLeavingDashboard() {
        this.stop(false);
        this.setStatus("Ready");
    }
};

voiceGuide.initialize();

if (dashboardHashes.includes(window.location.hash)) {
    showDashboard();
}
