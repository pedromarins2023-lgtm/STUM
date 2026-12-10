import {
  Component,
  ChangeDetectionStrategy,
  signal
} from '@angular/core';

import {
  CommonModule
} from '@angular/common';

import {
  FormsModule
} from '@angular/forms';


@Component({
  selector: 'app-footer',

  standalone: true,

  imports: [
    CommonModule,
    FormsModule
  ],

  templateUrl: './footer.html',

  styleUrls: ['./footer.css'],

  changeDetection:
    ChangeDetectionStrategy.OnPush
})


export class Footer {

  feedback = '';

  mensagemSucesso =
    signal('');


  enviarFeedback(): void {

    const mensagem =
      this.feedback.trim();


    if (!mensagem) {
      return;
    }


    const feedbacks =
      JSON.parse(
        localStorage.getItem(
          'stum.feedbacks'
        ) || '[]'
      );


    const novoFeedback = {

      id: crypto.randomUUID(),

      mensagem,

      data:
        new Date().toISOString()

    };


    feedbacks.push(
      novoFeedback
    );


    localStorage.setItem(
      'stum.feedbacks',
      JSON.stringify(
        feedbacks
      )
    );


    this.feedback = '';


    this.mensagemSucesso.set(
      'Feedback enviado com sucesso! Obrigado por ajudar a melhorar a STUM.'
    );


    setTimeout(() => {

      this.mensagemSucesso.set('');

    }, 4000);

  }

}