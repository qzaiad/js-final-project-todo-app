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
const FILTERTYPE_KEY = 'filter_type';

let currentTasks; // Array of Objects
let filterType = 'all'; // all/active/completed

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
  // console.log('key', key, 'data', data);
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
    localStorage.removeItem(DARKMODE_KEY);
  }else{
    saveData(DARKMODE_KEY, '');
  }
}

themeToggleElement.onclick = saveThemeToggleCheckbox;

themeToggleElement.onkeydown = (event) => {
  // console.log(event);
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
  totalTaskNumberElement.textContent = String(getNumberOfLeftTasks())
}

const loadFilterType = () => {
  filterType = fetchData(FILTERTYPE_KEY);
  showTasks(undefined, filterType);
}

const taskToHtml = (task, index) => {
  // console.log('taskToHtml: task', task, 'index', index);
  return `
        <li class="task-item ${task.isCompleted ? 'completed' : ''}" data-index="${index}" draggable="true">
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

const showTasks = (event, filter_type='all') => {
  const taskList = document.querySelectorAll('.task-item');
  let isCompleted = undefined;
  let markElements = filterAllElements;
  if(filter_type === 'completed'){
    isCompleted = true;
    markElements = filterCompletedElements;
  }
  else if(filter_type === 'active'){
    isCompleted = false;
    markElements = filterActiveElements;
  }
  else if(filter_type !== 'all'){
    throw 'Invalid filter_type'
  }

  filterType = filter_type;
  saveData(FILTERTYPE_KEY, filter_type);

  taskList.forEach((taskElement) => {
    taskElement.style.display = '';
    // !== for booleans is the same as xor
    if((isCompleted !== undefined) && ((isCompleted === true) !== Boolean(taskElement.classList.contains('completed')))){  // not completed => hide it
      taskElement.style.display = 'none';
    }
  });
  [...filterCompletedElements, ...filterActiveElements, ...filterAllElements].forEach((element) => {
    element.classList.remove('task__filter--is-active');
  });

  [...markElements].forEach((element) => {
    element.classList.add('task__filter--is-active');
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
  
  if(newTask){
    currentTasks.push(newTask)
  }
  let tasksHtml = tasksToHtml(currentTasks);
  if(!tasksHtml){
    tasksHtml = emptyTaskList;
  }
  taskListElement.innerHTML = tasksHtml;
  updateTotalNumberOfTasks();

  addEventHandlersForToggleTasks();
  addEventHandlersForDeleteTasks();
  addEventHandlersForDragAndDrop();
}

const saveAndLoadTasks = () => {
  saveData(TASK_KEY, currentTasks);
  saveData(FILTERTYPE_KEY, filterType);
  loadTasks();
  loadFilterType();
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
  // console.log('newTaskCheckboxElement.onclick', event);
  return addTask(event, true);
}

newTaskCheckboxElement.onkeydown = (event) => {
  return addTask(event, true);
}


const addEventHandlersForDragAndDrop = () => {
  const items = document.querySelectorAll('.task-item[draggable]');
  let draggedIndex = null;

  items.forEach((item) => {

    item.addEventListener('dragstart', () => {
      draggedIndex = parseInt(item.dataset.index);
      item.classList.add('task-item--dragging');
    });

    item.addEventListener('dragend', () => {
      item.classList.remove('task-item--dragging');
      document.querySelectorAll('.task-item')
        .forEach(i => i.classList.remove('task-item--dragOver'));
    });

    item.addEventListener('dragover', (e) => {
      e.preventDefault(); // required to allow drop
      item.classList.add('task-item--dragOver');
    });

    item.addEventListener('dragleave', () => {
      item.classList.remove('task-item--dragOver');
    });

    item.addEventListener('drop', () => {
      const targetIndex = parseInt(item.dataset.index);
      if (draggedIndex === null || draggedIndex === targetIndex) return;

      // reorder current_tasks array
      const [draggedTask] = currentTasks.splice(draggedIndex, 1);  // mutable. returns an arr with the removed elements
      /**
       * If start >= array.length, no element will be deleted, but the method
       * will behave as an adding function, adding as many elements as provided.
       */
      currentTasks.splice(targetIndex, 0, draggedTask); // insert draggedTask at index targetIndex

      saveAndLoadTasks();
    });

  });
};

export const initOnStartUp = () => {
  loadDarkMode();
  loadTasks();
  loadFilterType();
  addEventHandlersForClearCompletedTasks();

  filterCompletedElements.forEach((element) => {element.onclick = (event) => {showTasks(event, 'completed'); return true;};});
  filterActiveElements.forEach((element) => {element.onclick = (event) => {showTasks(event, 'active'); return true;};});
  filterAllElements.forEach((element) => {element.onclick = (event) => {showTasks(event, 'all'); return true;};});

  filterCompletedElements.forEach((element) => {element.onkeydown = (event) => { if(event.key == 'Enter') { element.onclick(); }; return true;};});
  filterActiveElements.forEach((element) => {element.onkeydown = (event) => { if(event.key == 'Enter') { element.onclick(); }; return true;};});
  filterAllElements.forEach((element) => {element.onkeydown = (event) => { if(event.key == 'Enter') { element.onclick(); }; return true;};});
}