import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';

@Component({
  selector: 'bench-root',
  standalone: true,
  template: `<main data-scenario="b0">
    <h1>No icons</h1>
    <p>Shell without icon usage.</p>
  </main>`,
})
class BenchApp {}

bootstrapApplication(BenchApp).catch((err) => console.error(err));
