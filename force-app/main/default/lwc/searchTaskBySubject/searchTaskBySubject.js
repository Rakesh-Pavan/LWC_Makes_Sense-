import { LightningElement, wire } from 'lwc';
import getTasksBySubject from '@salesforce/apex/TaskController.getTasksBySubject';

export default class SearchTaskBySubject extends LightningElement {
    subjectText = 'Follow'; // You can change this to any string you want to search for in the Task Subject
    taskList;
    @wire(getTasksBySubject, { subjectString: '$subjectText' }) // Dynamic binding for reactivity.
    wiredTasks({data, error}){
        try{
            if(data){
                this.taskList = data;
            }
        }
        catch(error){
            console.error('Error in wiredTasks: '+error.body.message);
        }
    }
}