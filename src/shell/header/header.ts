import { Component } from '@angular/core';
import { RouterLinkActive } from '@angular/router';

@Component({
	selector: 'app-header',
	imports: [RouterLinkActive],
	templateUrl: './header.html',
	styleUrl: './header.css',
})
export class Header {}
