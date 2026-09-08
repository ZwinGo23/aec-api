import { DatePipe } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { RouterLink } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { HomeService } from '../../core/services/home.service';
import { AnnouncementModel } from '../../core/models/announcement.model';
import { finalize } from 'rxjs';
import { LucidePlus } from '@lucide/angular';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    DatePipe,
    ReactiveFormsModule,
    RouterLink,
    LucidePlus
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {

  presentation = signal('');
  readonly announcements = signal<AnnouncementModel[]>([]);
  loading = (signal(true));
  readonly editingPresentation = signal(false);
  readonly savingPresentation = signal(false);
  readonly presentationError = signal('');

  readonly presentationForm = new FormGroup({
    content: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required
      ]
    })
  });

  constructor(
    private readonly homeService: HomeService,
    readonly authService: AuthService
  ) { }

  ngOnInit(): void {
    this.loadPresentation();
    this.loadAnnouncements();
  }

  editPresentation(): void {
    this.presentationForm.setValue({
      content: this.presentation()
    });

    this.presentationError.set('');
    this.editingPresentation.set(true);
  }

  cancelPresentationEdition(): void {
    this.editingPresentation.set(false);
    this.presentationError.set('');

    this.presentationForm.reset({
      content: this.presentation()
    });
  }

  savePresentation(): void {
    if (this.presentationForm.invalid) {
      this.presentationForm.markAllAsTouched();
      return;
    }

    const content =
      this.presentationForm.controls.content.value.trim();

    if (!content) {
      return;
    }

    this.savingPresentation.set(true);
    this.presentationError.set('');

    this.homeService.updatePresentation(content)
      .pipe(
        finalize(() => {
          this.savingPresentation.set(false);
        })
      )
      .subscribe({
        next: () => {
          this.presentation.set(content);
          this.editingPresentation.set(false);
        },

        error: () => {
          this.presentationError.set(
            'Une erreur est survenue lors de la modification de la présentation.'
          );
        }
      });
  }

  private loadPresentation(): void {
    this.loading.set(true);

    this.homeService.getPresentation()
      .pipe(
        finalize(() => {
          this.loading.set(false);
        })
      )
      .subscribe({
        next: presentation => {
          this.presentation.set(presentation.content);
        },

        error: error => {
          this.presentationError.set('Impossible de charger la présentation du club.');
        }
      });
  }

  private loadAnnouncements(): void {
  this.homeService.getLatestAnnouncements().subscribe({
    next: announcements => {
      this.announcements.set(announcements);
    }
  });
}
}