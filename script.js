// Cursor Tracker
const cursor = document.getElementById('cursor-tracker');
document.addEventListener('mousemove', e => {
  cursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
});

// Authentication
let currentUser = null;
const authModal = document.getElementById('auth-modal');
const authForm = document.getElementById('auth-form');
const authEmail = document.getElementById('auth-email');
const authPassword = document.getElementById('auth-password');
const authError = document.getElementById('auth-error');
const authStatus = document.getElementById('auth-status');
const userIdDisplay = document.getElementById('user-id-display');
const signOutBtn = document.getElementById('sign-out-btn');
let usersDB = {}; // In-memory DB

authForm.addEventListener('submit', e => {
  e.preventDefault();
  const email = authEmail.value.trim();
  const pass = authPassword.value.trim();

  if (!usersDB[email]) { // Register
    usersDB[email] = pass;
    currentUser = email;
    signInSuccess();
  } else {
    if (usersDB[email] === pass) {
      currentUser = email;
      signInSuccess();
    } else {
      authError.textContent = "Incorrect password, please try again later.";
      authError.classList.remove('hidden');
    }
  }
});

function signInSuccess() {
  authModal.classList.add('hidden');
  authStatus.textContent = "Signed In";
  userIdDisplay.textContent = currentUser;
  userIdDisplay.classList.remove('hidden');
  signOutBtn.classList.remove('hidden');
  document.getElementById('add-course-toggle').classList.remove('hidden');
  authError.classList.add('hidden');
}

// Sign out
signOutBtn.addEventListener('click', () => {
  currentUser = null;
  authModal.classList.remove('hidden');
  authStatus.textContent = "Not Signed In";
  userIdDisplay.classList.add('hidden');
  signOutBtn.classList.add('hidden');
});

// Courses
let courses = [];
const courseFormSection = document.getElementById('course-form-section');
const addCourseToggleBtn = document.getElementById('add-course-toggle');
const courseForm = document.getElementById('course-form');
const submitCourseBtn = document.getElementById('submit-course-btn');
const formErrorEl = document.getElementById('form-error');
const coursesListEl = document.getElementById('courses-list');
const noCoursesMessageEl = document.getElementById('no-courses-message');

addCourseToggleBtn.addEventListener('click', () => {
  courseFormSection.classList.toggle('hidden');
  addCourseToggleBtn.textContent = courseFormSection.classList.contains('hidden') ? 'Add Course' : 'Hide Form';
});

// Add Course
courseForm.addEventListener('submit', e => {
  e.preventDefault();
  if (!currentUser) return;

  const title = document.getElementById('course-title').value.trim();
  const desc = document.getElementById('course-description').value.trim();
  const content = document.getElementById('lesson-content').value.trim();

  const quizQuestions = [];
  const questions = document.querySelectorAll('.quiz-question');
  const options = document.querySelectorAll('.quiz-options');
  const answers = document.querySelectorAll('.quiz-answer');
  for(let i=0;i<questions.length;i++){
    if(questions[i].value && options[i].value && answers[i].value){
      quizQuestions.push({
        question: questions[i].value,
        options: options[i].value.split(','),
        answer: answers[i].value
      });
    }
  }

  const lesson = { title: 'Introduction', content, quiz: quizQuestions };
  const newCourse = { id: 'course-' + Date.now(), title, description: desc, instructor: currentUser, lessons: [lesson] };
  courses.push(newCourse);
  renderCourses();
  courseForm.reset();
  courseFormSection.classList.add('hidden');
  addCourseToggleBtn.textContent = 'Add Course';
});

// Render Courses
function renderCourses() {
  coursesListEl.innerHTML = '';
  if(courses.length===0){ noCoursesMessageEl.classList.remove('hidden'); return; }
  noCoursesMessageEl.classList.add('hidden');

  courses.forEach(course => {
    const card = document.createElement('div');
    card.className = "course-card";
    card.innerHTML = `<h3>${course.title}</h3><p>${course.description}</p>`;
    card.addEventListener('click', () => openLessonModal(course,0));
    coursesListEl.appendChild(card);
  });
}

// Lesson Modal
const lessonModal = document.getElementById('lesson-modal');
const modalCourseTitle = document.getElementById('modal-course-title');
const modalLessonContent = document.getElementById('modal-lesson-content');
const closeModalBtn = document.getElementById('close-modal');
let currentCourse = null;
let currentLessonIndex = 0;

function openLessonModal(course,index){
  currentCourse=course;
  currentLessonIndex=index;
  showLesson();
  lessonModal.classList.remove('hidden');
}
function showLesson(){
  const lesson = currentCourse.lessons[currentLessonIndex];
  modalCourseTitle.textContent=`${currentCourse.title} - ${lesson.title}`;
  modalLessonContent.textContent=lesson.content;
}
closeModalBtn.addEventListener('click',()=>lessonModal.classList.add('hidden'));

// Next/Prev
document.getElementById('next-lesson-btn').addEventListener('click',()=>{
  const lesson=currentCourse.lessons[currentLessonIndex];
  if(lesson.quiz && lesson.quiz.length>0){ openQuizModal(lesson.quiz); }
  else if(currentLessonIndex<currentCourse.lessons.length-1){ currentLessonIndex++; showLesson();}
  else{ alert("End of lessons!"); lessonModal.classList.add('hidden'); }
});
document.getElementById('prev-lesson-btn').addEventListener('click',()=>{ if(currentLessonIndex>0){ currentLessonIndex--; showLesson(); } });

// Quiz Modal
const quizModal=document.getElementById('quiz-modal');
const quizTitle=document.getElementById('quiz-title');
const quizQuestionsDiv=document.getElementById('quiz-questions');
const closeQuizBtn=document.getElementById('close-quiz-modal');
const submitQuizBtn=document.getElementById('submit-quiz');
let currentQuiz=[];

function openQuizModal(quiz){
  currentQuiz=quiz;
  quizTitle.textContent="Quiz Time!";
  quizQuestionsDiv.innerHTML='';
  quiz.forEach((q,i)=>{
    const div=document.createElement('div');
    div.innerHTML=`<p><strong>${i+1}. ${q.question}</strong></p>`;
    q.options.forEach(opt=>{
      div.innerHTML+=`<label><input type="radio" name="q${i}" value="${opt}"> ${opt}</label><br>`;
    });
    quizQuestionsDiv.appendChild(div);
  });
  lessonModal.classList.add('hidden');
  quizModal.classList.remove('hidden');
}

closeQuizBtn.addEventListener('click',()=>{
  quizModal.classList.add('hidden');
  lessonModal.classList.remove('hidden');
});

submitQuizBtn.addEventListener('click',()=>{
  let score=0;
  currentQuiz.forEach((q,i)=>{
    const selected=document.querySelector(`input[name=q${i}]:checked`);
    if(selected && selected.value===q.answer) score++;
  });
  alert(`You scored ${score}/${currentQuiz.length}`);
  quizModal.classList.add('hidden');
});
