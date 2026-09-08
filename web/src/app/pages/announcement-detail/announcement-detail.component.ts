import { DatePipe } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { AnnouncementModel } from '../../core/models/announcement.model';
import { HomeService } from '../../core/services/home.service';

@Component({
  selector: 'app-announcement-detail',
  standalone: true,
  imports: [
    DatePipe,
    RouterLink
  ],
  templateUrl: './announcement-detail.component.html',
  styleUrl: './announcement-detail.component.scss'
})
export class AnnouncementDetailComponent implements OnInit {

  readonly announcement = signal<AnnouncementModel | null>(null);

  readonly loading = signal(true);
  readonly notFound = signal(false);
  readonly errorMessage = signal('');

  constructor(
    private readonly route: ActivatedRoute,
    private readonly homeService: HomeService
  ) {}

  ngOnInit(): void {
    const id = Number(
      this.route.snapshot.paramMap.get('id')
    );

    if (!Number.isInteger(id) || id <= 0) {
      this.loading.set(false);
      this.notFound.set(true);
      return;
    }

    this.loadAnnouncement(id);
  }

  private loadAnnouncement(id: number): void {
    this.loading.set(true);
    this.notFound.set(false);
    this.errorMessage.set('');

    this.homeService.getAnnouncement(id)
      .pipe(
        finalize(() => {
          this.loading.set(false);
        })
      )
      .subscribe({
        next: announcement => {
          this.announcement.set(announcement);
        },

        error: error => {
          if (error.status === 404) {
            this.notFound.set(true);
            return;
          }

          this.errorMessage.set(
            'Impossible de charger cette annonce.'
          );
        }
      });
  }
}