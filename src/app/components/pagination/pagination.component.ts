import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-pagination',
  standalone: true,
  templateUrl: './pagination.component.html',
})
export class PaginationComponent {
  page = input.required<number>();
  totalPages = input.required<number>();
  perPage = input.required<number>();

  pageChange = output<number>();
  perPageChange = output<number>();

  readonly perPageOptions = [10, 25, 50, 100];

  get pages(): number[] {
    const total = this.totalPages();
    const current = this.page();
    const pages: number[] = [];
    const maxVisible = 5;
    let start = Math.max(1, current - Math.floor(maxVisible / 2));
    let end = Math.min(total, start + maxVisible - 1);
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  }

  goToPage(p: number): void {
    if (p >= 1 && p <= this.totalPages() && p !== this.page()) {
      this.pageChange.emit(p);
    }
  }

  onPerPageChange(value: string): void {
    this.perPageChange.emit(Number(value));
  }
}
