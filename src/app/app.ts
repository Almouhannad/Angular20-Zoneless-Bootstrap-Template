import { Component, signal } from '@angular/core';

@Component({
	selector: 'app-root',
	imports: [],
	templateUrl: './app.html',
	styleUrl: './app.css',
})
export class App {
	protected readonly title = signal('Angular20-Zoneless-Bootstrap-Template');
}
