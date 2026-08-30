// import * as elements from "./elements";
import {
  themeToggleCheckboxElement,
  themeToggleElement,
  inputTextElement,
  taskListElement,
  clearElement,
  filterCompletedElements,
  filterActiveElements,
  filterAllElements,
  taskCheckboxElements,
  newTaskCheckboxElement,
  totalTaskNumberElement,
} from "./elements";

const DARKMODE_KEY = 'darkmode';
const TASK_KEY = 'tasks';

let currentTasks; // Array of Objects

const saveData = (key, value) => {
  /**
   * JSON.stringify() converts a JavaScript Object into JSON text.
   * ["Ford", "Volvo", "BMW"] -> '["Ford", "Volvo", "BMW"]'
   * 
   * const person = {name: "John", age: 30, city: "New York"}; -> '{"name":"John","age":30,"city":"New York"}'
   */
  localStorage.setItem(key, JSON.stringify(value));
}

const fetchData = (key) => {
  /**
   * JSON.parse() converts JSON text into a JavaScript value.
   * const person = JSON.parse('{"name":"John","age":30,"city":"New York"}'); -> js object
   * const cars = JSON.parse('["Ford","Volvo","BMW"]') -> js array;
   */
  let data = localStorage.getItem(key); // string: if key not found -> null. if found and empty -> "" is returned
  console.log('key', key, 'data', data);
  return data ? JSON.parse(data) : [];
}

//---------Handle Toggle

const isDarkMode = () => {
  return localStorage.getItem(DARKMODE_KEY) !== null;
}

const loadDarkMode = () => {
  themeToggleCheckboxElement.checked = isDarkMode();
}

const saveThemeToggleCheckbox = () => {
  if(themeToggleCheckboxElement.checked){
    saveData(DARKMODE_KEY, '');
  }else{
    localStorage.removeItem(DARKMODE_KEY);
  }
}

themeToggleElement.onclick = saveThemeToggleCheckbox;

themeToggleElement.onkeydown = (event) => {
  console.log(event);
  if(event.key === 'Enter'){
    themeToggleCheckboxElement.checked = !themeToggleCheckboxElement.checked;
    themeToggleElement.onclick();
  }
  // return true iff tab should still work, otherwise use addEventListener() without return true
  return true;
}

//---------Update total number of tasks

const getNumberOfLeftTasks = () => {
  let counter = 0;
  currentTasks.forEach((currentTask) => {
    counter += Number(!currentTask.isCompleted);
  });
  return counter;
}

const updateTotalNumberOfTasks = () => {
console.log('updateTotalNumberOfTasks: currentTasks.length', currentTasks.length);
  totalTaskNumberElement.textContent = String(getNumberOfLeftTasks())
}

const taskToHtml = (task, index) => {
  // console.log('taskToHtml: task', task, 'index', index);
  return `
        <li class="task-item ${task.isCompleted ? 'completed' : ''}" data-index="${index}">
          <div class="task__checkbox" tabindex="0"  role="button"></div>
          <p class="task_content">${task.value}</p>
          <img class="task__delete" src="./images/icon-cross.svg" alt="delete item">
        </li>
`;
}

const emptyTaskList = `
        <li class="empty-list">
          <p class="empty-task-content">Task list is empty</p>
        </li>
`

const tasksToHtml = (tasks) => {
  let result = '';
    tasks.forEach((task, index) => {
      result += taskToHtml(task, index);
    }
  )
  return result;
  // console.log('tasksToHtml: result', result);
}

//---------Add event listeners on clicking the task's checkbox (circle)

const toggleTask = (event, index) => {
  // console.log('toggleTask: index', index);
  currentTasks[index].isCompleted = !currentTasks[index].isCompleted;
  event.currentTarget.parentElement.classList.toggle('completed');
  /**
   * this will re-renders the task list (rebuilds the DOM),
   * which destroys and recreates all checkboxes ? so focus
   * is lost because the element that had focus no longer exists.
   * -> just save data to localStorage
   */
  // saveAndLoadTasks();
  saveData(TASK_KEY, currentTasks);
}

const addEventHandlersForToggleTasks = () => {
  const toggleElements = document.querySelectorAll('.task__checkbox');
  toggleElements?.forEach((toggleElement, index) => {
    toggleElement.onclick = (event) => {
      toggleTask(event, index);
    }
  });
};

//---------Add event listeners for clicking the task's checkbox (circle)

const deleteTask = (event, index) => {
  // console.log('deleteTask: index', index);
  if(!confirm(`Are you sure you want to delete task ${currentTasks[index].value}?`)){
    return;
  }
  currentTasks.splice(index, 1);
  /**
   * deleting an element directly from DOM will invalidate indexes in
   * existing event listeners for delete tasks
   */
  // saveData(TASK_KEY, currentTasks);
  // event.currentTarget.parentElement.remove();
  saveAndLoadTasks();
}

const addEventHandlersForDeleteTasks = () => {
  const deleteElements = document.querySelectorAll('.task__delete');
  deleteElements?.forEach((deleteElement, index) => {
    deleteElement.onclick = (event) => {
      deleteTask(event, index);
    }
  });
};

//---------Add event listener for clicking on "Clear Completed"

const showTasks = (event, isCompleted=undefined) => {
  const taskList = document.querySelectorAll('.task-item');
  taskList.forEach((taskElement) => {
    taskElement.style.display = '';
    // !== for booleans is the same as xor
    if((isCompleted !== undefined) && ((isCompleted === true) !== Boolean(taskElement.classList.contains('completed')))){  // not completed => hide it
      taskElement.style.display = 'none';
    }
  });
}

//---------Add event listener for clicking on "Clear Completed"

const clearCompletedTasks = () => {
  // console.log('deleteTask: index', index);
  if(!confirm(`Are you sure you want to clear completed tasks?`)){
    return;
  }
  currentTasks = currentTasks.filter(task => !task.isCompleted);
  saveAndLoadTasks();
}

const addEventHandlersForClearCompletedTasks = () => {
    clearElement.onclick = clearCompletedTasks;
    clearElement.onkeydown = clearCompletedTasks;
};

//---------Load tasks---------
const loadTasks = (newTask) => {
  currentTasks = fetchData(TASK_KEY);
  // console.log('loadTasks:currentTasks', currentTasks);
  if(newTask){
    currentTasks.push(newTask)
  }
  let tasksHtml = tasksToHtml(currentTasks);
  console.log('loadTasks: tasksHtml1', tasksHtml);
  if(!tasksHtml){
    tasksHtml = emptyTaskList;
  }
  console.log('loadTasks: tasksHtml2', tasksHtml);
  taskListElement.innerHTML = tasksHtml;
  updateTotalNumberOfTasks();
  addEventHandlersForToggleTasks();
  addEventHandlersForDeleteTasks();
}

const saveAndLoadTasks = () => {
  saveData(TASK_KEY, currentTasks);
  loadTasks();
}

//---------Add a new task

const addTask = (event, isCompleted=false) => {
  let newTask = inputTextElement.value.trim();
  if(newTask){
    currentTasks.push({value: newTask, isCompleted: isCompleted});
    saveAndLoadTasks();
    inputTextElement.value = '';
  }
  // return true iff tab should still work, otherwise use addEventListener() without return true
  return true;
}

inputTextElement.onkeydown = (event) => {
  if(event.key == 'Enter'){
    addTask(event);
  }
};

newTaskCheckboxElement.onclick = (event) => {
  // event.preventDefault();
  console.log('newTaskCheckboxElement.onclick', event);
  return addTask(event, true);
}

newTaskCheckboxElement.onkeydown = (event) => {
  return addTask(event, true);
}

export const initOnStartUp = () => {
  console.log("--------------------initOnStartUp--------------------");
  console.log('themeToggleCheckboxElement', themeToggleCheckboxElement);
  console.log(taskListElement);
  console.log(clearElement);
  console.log(filterCompletedElements);
  console.log(filterActiveElements);
  console.log(filterAllElements);
  console.log(taskCheckboxElements);
  loadDarkMode();
  loadTasks();
  addEventHandlersForClearCompletedTasks();

  filterCompletedElements.forEach((element) => {element.onclick = (event) => {showTasks(event, true); return true;};});
  filterActiveElements.forEach((element) => {element.onclick = (event) => {showTasks(event, false); return true;};});
  filterAllElements.forEach((element) => {element.onclick = (event) => {showTasks(event, undefined); return true;};});

  filterCompletedElements.forEach((element) => {element.onkeydown = (event) => { if(event.key == 'Enter') { element.onclick(); }; return true;};});
  filterActiveElements.forEach((element) => {element.onkeydown = (event) => { if(event.key == 'Enter') { element.onclick(); }; return true;};});
  filterAllElements.forEach((element) => {element.onkeydown = (event) => { if(event.key == 'Enter') { element.onclick(); }; return true;};});

}