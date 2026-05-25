import { LightningElement } from 'lwc';
import getTasksBySubject from '@salesforce/apex/TaskController.getTasksBySubject';

export default class SearchTaskBySubjectImperative extends LightningElement {
    taskList;
    subjectText = '';
    handleSubjectChange(event){
        this.subjectText = event.target.value;
    }

    searchTasks(){
        // Calling method imperatively, which allows us to call it in response to user actions, such as a button click, and also gives us more control over when the data is fetched.
        getTasksBySubject({subjectString: this.subjectText})
        .then(result => {
            this.taskList = result;
        })
        .catch(error => {
            console.error('Error fetching tasks:', error);
        });
    }
}