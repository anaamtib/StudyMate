
   /**
 * StudyMate - منصة تنظيم الطلاب
 * الملف الرئيسي للجافاسكريبت
 */

// ==================== المتغيرات العامة ====================
let currentUser = null;
let currentChild = null;
let tasks = [];
let exams = [];
let subjects = [];
let currentEditItem = { type: null, id: null };
let usersDatabase = [];

// بيانات الأطفال
const defaultChildrenData = {
    'أحمد': {
        subjects: [{id:'a1',name:'الرياضيات'},{id:'a2',name:'الفيزياء'}],
        tasks: [{id:'at1',title:'حل واجب الرياضيات',date:getFutureDate(1),completed:false}],
        exams: [{id:'ae1',title:'امتحان الرياضيات',date:getFutureDate(5)}]
    },
    'سارة': {
        subjects: [{id:'s1',name:'العلوم'},{id:'s2',name:'الإنجليزية'}],
        tasks: [{id:'st1',title:'تجربة العلوم',date:getFutureDate(2),completed:false}],
        exams: [{id:'se1',title:'امتحان العلوم',date:getFutureDate(7)}]
    },
    'محمد': {
        subjects: [{id:'m1',name:'الرياضيات'},{id:'m2',name:'الكيمياء'}],
        tasks: [{id:'mt1',title:'حل مسائل الرياضيات',date:getFutureDate(1),completed:false}],
        exams: [{id:'me1',title:'امتحان الكيمياء',date:getFutureDate(6)}]
    }
};

// ==================== دوال مساعدة ====================
function getToday() {
    return new Date().toISOString().split('T')[0];
}

function getTomorrow() {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
}

function getFutureDate(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().split('T')[0];
}

function showToast(message, isError = false) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fas ${isError ? 'fa-exclamation-triangle' : 'fa-check-circle'}"></i> ${message}`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// ==================== إدارة المستخدمين ====================
function loadUsersDatabase() {
    const saved = localStorage.getItem('studymate_users');
    if (saved) {
        usersDatabase = JSON.parse(saved);
    } else {
        usersDatabase = [
            { id: '1', fullName: 'الطالبة انعام', username: 'انعام', password: '012005', email: 'enam@example.com', type: 'student', createdAt: new Date().toISOString() },
            { id: '2', fullName: 'ولي الأمر', username: 'ولي', password: '012005', email: 'waly@example.com', type: 'parent', children: ['أحمد', 'سارة', 'محمد'], createdAt: new Date().toISOString() }
        ];
        saveUsersDatabase();
    }
}

function saveUsersDatabase() {
    localStorage.setItem('studymate_users', JSON.stringify(usersDatabase));
}

function findUserByUsername(username) {
    return usersDatabase.find(u => u.username === username);
}

function registerUser(fullName, username, password, email, type) {
    if (findUserByUsername(username)) {
        showToast('❌ اسم المستخدم موجود بالفعل', true);
        return false;
    }
    
    if (password.length < 6) {
        showToast('كلمة المرور يجب أن تكون 6 أحرف على الأقل', true);
        return false;
    }
    
    const newUser = {
        id: Date.now().toString(),
        fullName: fullName,
        username: username,
        password: password,
        email: email || '',
        type: type,
        createdAt: new Date().toISOString()
    };
    
    if (type === 'parent') {
        newUser.children = ['أحمد', 'سارة', 'محمد'];
    }
    
    usersDatabase.push(newUser);
    saveUsersDatabase();
    
    const userDataKey = `studymate_data_${username}`;
    const defaultData = {
        subjects: [{ id: '1', name: 'الرياضيات' }, { id: '2', name: 'الفيزياء' }, { id: '3', name: 'اللغة العربية' }],
        tasks: [{ id: '1', title: 'مرحباً بك في StudyMate', date: getTomorrow(), completed: false }],
        exams: [{ id: '1', title: 'استعد للامتحانات', date: getFutureDate(7) }]
    };
    localStorage.setItem(userDataKey, JSON.stringify(defaultData));
    
    showToast('✅ تم إنشاء الحساب بنجاح! يمكنك تسجيل الدخول الآن');
    return true;
}

// ==================== تحميل وحفظ البيانات ====================
function loadData() {
    if (!currentUser) return;
    
    if (currentUser.type === 'parent' && currentChild && defaultChildrenData[currentChild]) {
        const child = defaultChildrenData[currentChild];
        subjects = [...child.subjects];
        tasks = [...child.tasks];
        exams = [...child.exams];
    } else {
        const userDataKey = `studymate_data_${currentUser.username}`;
        const savedData = localStorage.getItem(userDataKey);
        
        if (savedData) {
            const data = JSON.parse(savedData);
            subjects = data.subjects || [];
            tasks = data.tasks || [];
            exams = data.exams || [];
        } else {
            subjects = [{ id: '1', name: 'الرياضيات' }, { id: '2', name: 'الفيزياء' }];
            tasks = [{ id: '1', title: 'مهمة تجريبية', date: getTomorrow(), completed: false }];
            exams = [{ id: '1', title: 'امتحان تجريبي', date: getFutureDate(7) }];
            saveData();
        }
    }
}

function saveData() {
    if (!currentUser) return;
    
    if (currentUser.type === 'parent' && currentChild && defaultChildrenData[currentChild]) {
        defaultChildrenData[currentChild].subjects = subjects;
        defaultChildrenData[currentChild].tasks = tasks;
        defaultChildrenData[currentChild].exams = exams;
    } else {
        const userDataKey = `studymate_data_${currentUser.username}`;
        localStorage.setItem(userDataKey, JSON.stringify({ subjects, tasks, exams }));
    }
}

// ==================== المواد ====================
function addSubject() {
    const name = document.getElementById('subjectName')?.value;
    if (!name?.trim()) { showToast('الرجاء إدخال اسم المادة', true); return; }
    subjects.push({ id: Date.now().toString(), name: name.trim() });
    saveData();
    showSubjectsPage();
    showToast('✅ تم إضافة المادة');
    if (document.getElementById('subjectName')) document.getElementById('subjectName').value = '';
}

function editSubject(id) {
    const subject = subjects.find(s => s.id === id);
    if (!subject) return;
    currentEditItem = { type: 'subject', id: id };
    document.getElementById('modalTitle').innerHTML = 'تعديل المادة';
    document.getElementById('editInput').value = subject.name;
    document.getElementById('editDate').style.display = 'none';
    document.getElementById('editModal').style.display = 'flex';
}

function deleteSubject(id) {
    if (confirm('هل أنت متأكد من حذف هذه المادة؟')) {
        subjects = subjects.filter(s => s.id !== id);
        saveData();
        showSubjectsPage();
        showToast('🗑️ تم حذف المادة');
    }
}

// ==================== المهام ====================
function addTask() {
    const title = document.getElementById('taskTitle')?.value;
    const date = document.getElementById('taskDate')?.value;
    if (!title?.trim()) { showToast('الرجاء إدخال عنوان المهمة', true); return; }
    tasks.push({ id: Date.now().toString(), title: title.trim(), date: date || getTomorrow(), completed: false });
    saveData();
    showTasksPage();
    showToast('✅ تم إضافة المهمة');
    if (document.getElementById('taskTitle')) document.getElementById('taskTitle').value = '';
    if (document.getElementById('taskDate')) document.getElementById('taskDate').value = '';
}

function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    currentEditItem = { type: 'task', id: id };
    document.getElementById('modalTitle').innerHTML = 'تعديل المهمة';
    document.getElementById('editInput').value = task.title;
    document.getElementById('editDate').value = task.date;
    document.getElementById('editDate').style.display = 'block';
    document.getElementById('editModal').style.display = 'flex';
}

function deleteTask(id) {
    if (confirm('هل أنت متأكد من حذف هذه المهمة؟')) {
        tasks = tasks.filter(t => t.id !== id);
        saveData();
        showTasksPage();
        showToast('🗑️ تم حذف المهمة');
    }
}

function toggleTaskStatus(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveData();
        showTasksPage();
        showToast(task.completed ? '🎉 أحسنت! المهمة مكتملة' : 'تم إعادة فتح المهمة');
    }
}

// ==================== الامتحانات ====================
function addExam() {
    const title = document.getElementById('examTitle')?.value;
    const date = document.getElementById('examDate')?.value;
    if (!title?.trim()) { showToast('الرجاء إدخال عنوان الامتحان', true); return; }
    exams.push({ id: Date.now().toString(), title: title.trim(), date: date || getFutureDate(7) });
    saveData();
    showExamsPage();
    showToast('📅 تم إضافة الامتحان');
    if (document.getElementById('examTitle')) document.getElementById('examTitle').value = '';
    if (document.getElementById('examDate')) document.getElementById('examDate').value = '';
}

function editExam(id) {
    const exam = exams.find(e => e.id === id);
    if (!exam) return;
    currentEditItem = { type: 'exam', id: id };
    document.getElementById('modalTitle').innerHTML = 'تعديل الامتحان';
    document.getElementById('editInput').value = exam.title;
    document.getElementById('editDate').value = exam.date;
    document.getElementById('editDate').style.display = 'block';
    document.getElementById('editModal').style.display = 'flex';
}

function deleteExam(id) {
    if (confirm('هل أنت متأكد من حذف هذا الامتحان؟')) {
        exams = exams.filter(e => e.id !== id);
        saveData();
        showExamsPage();
        showToast('🗑️ تم حذف الامتحان');
    }
}

// ==================== الإحصائيات ====================
function getStatistics() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    const overdue = tasks.filter(t => !t.completed && t.date < getToday()).length;
    const rate = total === 0 ? 0 : Math.round((completed / total) * 100);
    return { total, completed, pending, overdue, rate };
}

function showNotifications() {
    const today = getToday();
    const notifications = [];
    tasks.forEach(task => { if (!task.completed && task.date === today) notifications.push(`⚠️ مهمة "${task.title}" مستحقة اليوم!`); });
    exams.forEach(exam => { if (exam.date === today) notifications.push(`📚 امتحان "${exam.title}" اليوم! بالتوفيق!`); });
    if (notifications.length > 0) alert(notifications.join('\n\n'));
    else showToast('📭 لا توجد تنبيهات جديدة');
}

function saveEdit() {
    const newValue = document.getElementById('editInput').value;
    if (!newValue?.trim()) { showToast('الرجاء إدخال قيمة صحيحة', true); return; }
    
    if (currentEditItem.type === 'subject') {
        const subject = subjects.find(s => s.id === currentEditItem.id);
        if (subject) { subject.name = newValue.trim(); saveData(); showSubjectsPage(); showToast('✅ تم تعديل المادة'); }
    } else if (currentEditItem.type === 'task') {
        const task = tasks.find(t => t.id === currentEditItem.id);
        if (task) {
            task.title = newValue.trim();
            const newDate = document.getElementById('editDate').value;
            if (newDate) task.date = newDate;
            saveData(); showTasksPage(); showToast('✅ تم تعديل المهمة');
        }
    } else if (currentEditItem.type === 'exam') {
        const exam = exams.find(e => e.id === currentEditItem.id);
        if (exam) {
            exam.title = newValue.trim();
            const newDate = document.getElementById('editDate').value;
            if (newDate) exam.date = newDate;
            saveData(); showExamsPage(); showToast('✅ تم تعديل الامتحان');
        }
    }
    closeModal();
}

function closeModal() {
    document.getElementById('editModal').style.display = 'none';
    currentEditItem = { type: null, id: null };
}

// ==================== عرض الصفحات ====================
function showDashboard() {
    const stats = getStatistics();
    const urgentTasks = tasks.filter(t => !t.completed && t.date === getToday()).length;
    const html = `
        <div class="dashboard-stats">
            <div class="stat-card" onclick="showTasksPage()"><h3><i class="fas fa-tasks"></i> المهام</h3><div class="stat-number">${stats.total}</div><p>${stats.completed} مكتملة</p>${urgentTasks > 0 ? `<p style="color:#ef4444;">⚠️ ${urgentTasks} مهام اليوم</p>` : ''}</div>
            <div class="stat-card" onclick="showExamsPage()"><h3><i class="fas fa-calendar-alt"></i> الامتحانات</h3><div class="stat-number">${exams.length}</div></div>
            <div class="stat-card" onclick="showSubjectsPage()"><h3><i class="fas fa-book"></i> المواد</h3><div class="stat-number">${subjects.length}</div></div>
            <div class="stat-card"><h3><i class="fas fa-chart-line"></i> نسبة الإنجاز</h3><div class="stat-number">${stats.rate}%</div><div style="background:#e2e8f0; border-radius:10px; height:8px; margin-top:10px;"><div style="background:#1e88e5; width:${stats.rate}%; height:8px; border-radius:10px;"></div></div></div>
        </div>
        <div class="section-card"><div class="section-title"><i class="fas fa-star"></i> مرحباً ${currentUser?.fullName || currentUser?.username}</div><p>StudyMate منظم الطلاب الذكي</p></div>
    `;
    document.getElementById('content').innerHTML = html;
    document.getElementById('pageTitle').innerHTML = currentChild ? `${currentChild} - لوحة التحكم` : 'لوحة التحكم';
}

function showSubjectsPage() {
    const html = `
        <div class="section-card"><div class="section-title"><i class="fas fa-plus-circle"></i> إضافة مادة جديدة</div><div class="input-flex"><input type="text" id="subjectName" placeholder="اسم المادة"><button class="btn-primary" onclick="addSubject()"><i class="fas fa-save"></i> إضافة</button></div></div>
        <div class="section-card"><div class="section-title"><i class="fas fa-book"></i> المواد الدراسية</div>${subjects.length === 0 ? '<div class="empty-message">لا توجد مواد</div>' : subjects.map(s => `<div class="subject-item"><div><i class="fas fa-book"></i> <strong>${escapeHtml(s.name)}</strong></div><div class="item-actions"><button class="edit-btn" onclick="editSubject('${s.id}')"><i class="fas fa-edit"></i></button><button class="delete-btn" onclick="deleteSubject('${s.id}')"><i class="fas fa-trash-alt"></i></button></div></div>`).join('')}</div>
    `;
    document.getElementById('content').innerHTML = html;
    document.getElementById('pageTitle').innerHTML = currentChild ? `${currentChild} - المواد` : 'المواد الدراسية';
}

function showTasksPage() {
    const today = getToday();
    const html = `
        <div class="section-card"><div class="section-title"><i class="fas fa-plus-circle"></i> إضافة مهمة جديدة</div><div class="input-flex"><input type="text" id="taskTitle" placeholder="عنوان المهمة"><input type="date" id="taskDate"><button class="btn-primary" onclick="addTask()"><i class="fas fa-save"></i> إضافة</button></div></div>
        <div class="section-card"><div class="section-title"><i class="fas fa-list"></i> قائمة المهام</div>${tasks.length === 0 ? '<div class="empty-message">لا توجد مهام</div>' : tasks.map(t => `<div class="task-item ${t.date === today && !t.completed ? 'task-urgent' : ''}"><div><input type="checkbox" ${t.completed ? 'checked' : ''} onchange="toggleTaskStatus('${t.id}')"> <span class="${t.completed ? 'completed' : ''}"><strong>${escapeHtml(t.title)}</strong></span><div style="font-size:0.8rem; color:#666;">📅 ${t.date} ${t.date === today && !t.completed ? '⚠️ مستحقة اليوم!' : ''}</div></div><div class="item-actions"><button class="edit-btn" onclick="editTask('${t.id}')"><i class="fas fa-edit"></i></button><button class="delete-btn" onclick="deleteTask('${t.id}')"><i class="fas fa-trash-alt"></i></button></div></div>`).join('')}</div>
    `;
    document.getElementById('content').innerHTML = html;
    document.getElementById('pageTitle').innerHTML = currentChild ? `${currentChild} - المهام` : 'المهام';
}

function showExamsPage() {
    const today = getToday();
    const html = `
        <div class="section-card"><div class="section-title"><i class="fas fa-calendar-plus"></i> إضافة امتحان جديد</div><div class="input-flex"><input type="text" id="examTitle" placeholder="عنوان الامتحان"><input type="date" id="examDate"><button class="btn-primary" onclick="addExam()"><i class="fas fa-save"></i> إضافة</button></div></div>
        <div class="section-card"><div class="section-title"><i class="fas fa-calendar-alt"></i> جدول الامتحانات</div>${exams.length === 0 ? '<div class="empty-message">لا توجد امتحانات</div>' : exams.map(e => `<div class="exam-item"><div><strong><i class="fas fa-book"></i> ${escapeHtml(e.title)}</strong><div style="font-size:0.8rem; color:#666;">🗓️ ${e.date} ${e.date === today ? '🎯 اليوم!' : ''}</div></div><div class="item-actions"><button class="edit-btn" onclick="editExam('${e.id}')"><i class="fas fa-edit"></i></button><button class="delete-btn" onclick="deleteExam('${e.id}')"><i class="fas fa-trash-alt"></i></button></div></div>`).join('')}</div>
    `;
    document.getElementById('content').innerHTML = html;
    document.getElementById('pageTitle').innerHTML = currentChild ? `${currentChild} - الامتحانات` : 'الامتحانات';
}

function showStatistics() {
    const stats = getStatistics();
    const html = `
        <div class="dashboard-stats"><div class="stat-card"><h3>📊 إجمالي المهام</h3><div class="stat-number">${stats.total}</div></div><div class="stat-card"><h3>✅ المنجزة</h3><div class="stat-number" style="color:#10b981;">${stats.completed}</div></div><div class="stat-card"><h3>⏳ المتبقية</h3><div class="stat-number" style="color:#f59e0b;">${stats.pending}</div></div><div class="stat-card"><h3>⚠️ المتأخرة</h3><div class="stat-number" style="color:#ef4444;">${stats.overdue}</div></div></div>
        <div class="section-card"><div class="section-title"><i class="fas fa-chart-pie"></i> نسبة الإنجاز</div><div style="background:#e2e8f0; border-radius:20px; height:30px;"><div style="background:linear-gradient(90deg,#1e88e5,#10b981); width:${stats.rate}%; height:100%; border-radius:20px; display:flex; align-items:center; justify-content:center; color:white;">${stats.rate}%</div></div></div>
        <div class="section-card"><div class="section-title"><i class="fas fa-trophy"></i> إنجازاتك</div><ul style="padding-right:20px;"><li>✓ ${stats.completed} مهمة مكتملة</li><li>✓ ${subjects.length} مادة دراسية</li><li>✓ ${stats.rate}% نسبة الإنجاز</li>${stats.overdue === 0 ? '<li>✓ لا توجد مهام متأخرة! أحسنت!</li>' : ''}</ul></div>
    `;
    document.getElementById('content').innerHTML = html;
    document.getElementById('pageTitle').innerHTML = currentChild ? `${currentChild} - الإحصائيات` : 'الإحصائيات';
}

function showChildrenPage() {
    const children = currentUser?.children || ['أحمد', 'سارة', 'محمد'];
    const html = `<div class="parent-welcome"><i class="fas fa-user-tie" style="font-size:2rem;"></i><h3>مرحباً ولي الأمر</h3><p>اختر أحد أطفالك لعرض تقدمه الدراسي</p></div>
        <div class="section-card"><div class="section-title"><i class="fas fa-child"></i> أطفالي</div><div class="children-grid">${children.map(child => `<div class="child-card" onclick="selectChild('${child}')"><div class="child-avatar"><i class="fas fa-user-graduate"></i></div><div class="child-name">${child}</div><div class="child-stats"><div class="child-stat"><div class="child-stat-number">${defaultChildrenData[child]?.tasks.length || 0}</div><div class="child-stat-label">مهام</div></div><div class="child-stat"><div class="child-stat-number">${defaultChildrenData[child]?.exams.length || 0}</div><div class="child-stat-label">امتحانات</div></div></div></div>`).join('')}</div></div>`;
    document.getElementById('content').innerHTML = html;
    document.getElementById('pageTitle').innerHTML = 'أطفالي';
}

function selectChild(childName) {
    currentChild = childName;
    loadData();
    showDashboard();
    showToast(`📚 عرض بيانات ${childName}`);
    updateChildBar();
}

function updateChildBar() {
    const topBar = document.querySelector('.top-navbar');
    let existing = document.querySelector('.current-child-bar');
    if (existing) existing.remove();
    if (currentUser?.type === 'parent' && currentChild) {
        const bar = document.createElement('div');
        bar.className = 'current-child-bar';
        bar.innerHTML = `<i class="fas fa-child"></i><span>عرض: <strong>${currentChild}</strong></span><button class="change-child-btn" onclick="switchToChildren()">تغيير</button>`;
        topBar.insertBefore(bar, topBar.children[1]);
    }
}

function switchToChildren() {
    currentChild = null;
    showChildrenPage();
    showToast('🔄 العودة إلى قائمة الأطفال');
}

function showPage(page) {
    if (currentUser?.type === 'parent' && !currentChild && page !== 'children' && page !== 'statistics') { showChildrenPage(); return; }
    if (page === 'dashboard') showDashboard();
    else if (page === 'subjects') showSubjectsPage();
    else if (page === 'tasks') showTasksPage();
    else if (page === 'exams') showExamsPage();
    else if (page === 'statistics') showStatistics();
    else if (page === 'children') showChildrenPage();
}

function escapeHtml(str) { if (!str) return ''; return str.replace(/[&<>]/g, m => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;' }[m] || m)); }

// ==================== تسجيل الدخول والخروج ====================
function showLogin() { document.getElementById('landingPage').style.display = 'none'; document.getElementById('loginContainer').style.display = 'flex'; document.getElementById('registerContainer').style.display = 'none'; }
function showRegister() { document.getElementById('landingPage').style.display = 'none'; document.getElementById('loginContainer').style.display = 'none'; document.getElementById('registerContainer').style.display = 'flex'; }
function showLanding() { document.getElementById('landingPage').style.display = 'flex'; document.getElementById('loginContainer').style.display = 'none'; document.getElementById('registerContainer').style.display = 'none'; }

document.getElementById('registerForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fullName = document.getElementById('regFullName').value;
    const username = document.getElementById('regUsername').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;
    const userType = document.getElementById('regUserType').value;
    if (!fullName || !username || !password) { showToast('الرجاء ملء جميع الحقول', true); return; }
    if (password !== confirmPassword) { showToast('كلمة المرور غير متطابقة', true); return; }
    if (registerUser(fullName, username, password, email, userType)) { showLogin(); }
});

document.getElementById('loginForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const userType = document.getElementById('userType').value;
    const user = findUserByUsername(username);
    if (user && user.password === password && user.type === userType) {
        currentUser = user; currentChild = null; loadData();
        document.getElementById('landingPage').style.display = 'none';
        document.getElementById('loginContainer').style.display = 'none';
        document.getElementById('registerContainer').style.display = 'none';
        document.getElementById('appContainer').style.display = 'flex';
        document.getElementById('userInfo').innerHTML = `<div class="user-avatar"><i class="fas ${user.type === 'student' ? 'fa-user-graduate' : 'fa-user-tie'}"></i></div><div class="user-name">${user.fullName || user.username}</div><div class="user-role">${user.type === 'student' ? 'طالب' : 'ولي أمر'}</div>`;
        document.getElementById('childrenNavBtn').style.display = user.type === 'parent' ? 'flex' : 'none';
        if (user.type === 'parent') { showChildrenPage(); showToast(`✨ مرحباً ولي الأمر`); }
        else { showDashboard(); showToast(`✨ مرحباً ${user.fullName || user.username}`); }
        setInterval(() => { if (document.getElementById('appContainer').style.display === 'flex') { const alerts = tasks.filter(t => !t.completed && t.date === getToday()); if (alerts.length) showToast(`🔔 ${alerts.length} مهمة مستحقة اليوم!`); } }, 30000);
    } else { showToast('❌ اسم المستخدم أو كلمة المرور غير صحيحة', true); }
});

document.getElementById('logoutBtn')?.addEventListener('click', () => { currentUser = null; currentChild = null; document.getElementById('appContainer').style.display = 'none'; document.getElementById('landingPage').style.display = 'flex'; showToast('تم تسجيل الخروج'); });
document.getElementById('menuToggle')?.addEventListener('click', () => { document.getElementById('sidebar').classList.toggle('open'); });
document.getElementById('notificationBell')?.addEventListener('click', showNotifications);
document.getElementById('cancelEditBtn')?.addEventListener('click', closeModal);
document.getElementById('saveEditBtn')?.addEventListener('click', saveEdit);

// تهيئة قاعدة البيانات
loadUsersDatabase();

// جعل الدوال عامة
window.showLogin = showLogin; window.showRegister = showRegister; window.showLanding = showLanding; window.showPage = showPage;
window.addSubject = addSubject; window.editSubject = editSubject; window.deleteSubject = deleteSubject;
window.addTask = addTask; window.editTask = editTask; window.deleteTask = deleteTask; window.toggleTaskStatus = toggleTaskStatus;
window.addExam = addExam; window.editExam = editExam; window.deleteExam = deleteExam;
window.selectChild = selectChild; window.switchToChildren = switchToChildren;