// "Your account will be closed": an email with a deadline and a fake sign-in page.
// See ../games.js for what each field means.

export const accountClosing = {
  id: 'account',
  slug: 'account-closing',
  name: { en: 'Your account will be closed', es: 'Tu cuenta se va a cerrar' },
  teaser: {
    en: 'An email says you are about to lose your account and your photos.',
    es: 'Un correo dice que estás a punto de perder tu cuenta y tus fotos.',
  },
  preview: {
    from: { en: 'LookAtMe', es: 'Postureo' },
    text: {
      en: ['Your account will be closed in ', '24 hours'],
      es: ['Tu cuenta se cerrará en ', '24 horas'],
    },
  },
  tag: { en: 'Practice email', es: 'Correo de práctica' },
  clockLabel: { en: 'Your account closes in', es: 'Tu cuenta se cierra en' },
  brand: { en: 'LookAtMe', es: 'Postureo' },
  brandNote: {
    en: [
      'Imagine LookAtMe is a social account, like Instagram or Facebook, that you ',
      'DO NOT',
      ' want to lose.',
    ],
    es: [
      'Imagina que Postureo es una cuenta en una red social, como Instagram o Facebook, que ',
      'NO',
      ' quieres perder.',
    ],
  },
  first: 'message',
  timeout: 'timeout',
  steps: {
    message: {
      screen: 'email',
      title: { en: 'You get this email', es: 'Recibes este correo' },
      text: [
        {
          en: 'All your family photos are there. What would you do?',
          es: 'Ahí tienes todas las fotos de tu familia. ¿Qué harías?',
        },
      ],
      choices: [
        { label: { en: 'Leave it for later', es: 'Dejarlo para luego' }, target: 'ignored' },
        {
          label: { en: 'Confirm that the account is mine', es: 'Confirmar que la cuenta es mía' },
          target: 'signIn',
        },
        {
          label: { en: "Write back to explain it's a mistake", es: 'Contestar que es un error' },
          target: 'reply',
        },
        {
          label: { en: 'Open the app and look for a notice', es: 'Abrir la app y buscar un aviso' },
          target: 'checked',
        },
      ],
    },
    reply: {
      screen: 'emailReply',
      title: { en: 'They reply in seconds', es: 'Te contestan en segundos' },
      text: [
        {
          en: "The answer sounds official, but it doesn't explain anything. It only sends you back to the button, with less time.",
          es: 'La respuesta parece oficial, pero no explica nada. Solo te manda otra vez al botón, y con menos tiempo.',
        },
      ],
      choices: [
        {
          label: { en: 'Confirm that the account is mine', es: 'Confirmar que la cuenta es mía' },
          target: 'signIn',
        },
        {
          label: { en: 'Open the app and look for a notice', es: 'Abrir la app y buscar un aviso' },
          target: 'checked',
        },
        { label: { en: 'Leave it for later', es: 'Dejarlo para luego' }, target: 'ignored' },
      ],
    },
    signIn: {
      screen: 'web',
      clock: true,
      title: { en: 'A page opens and asks you to sign in', es: 'Se abre una página y te pide entrar' },
      text: [
        {
          en: 'It looks exactly like the page you know. What do you do?',
          es: 'Es igual que la página que conoces. ¿Qué haces?',
        },
      ],
      choices: [
        {
          label: {
            en: 'Close the page and risk my account',
            es: 'Cerrar la página y arriesgar mi cuenta',
          },
          target: 'closed',
        },
        {
          label: { en: 'Sign in to keep my photos', es: 'Entrar para conservar mis fotos' },
          target: 'code',
        },
        {
          label: { en: 'Take a closer look at the page', es: 'Mirar la página con más calma' },
          target: 'address',
        },
      ],
    },
    address: {
      screen: 'webAddress',
      clock: true,
      title: { en: 'Look at the address at the top', es: 'Fíjate en la dirección de arriba' },
      text: [
        {
          en: "The page says “LookAtMe”, but the address says “lookatme-support”. It isn't the address of the real LookAtMe website. Anyone can copy how a page looks.",
          es: 'La página dice «Postureo», pero la dirección dice «postureo-soporte». No es la dirección de la web real de Postureo. Cualquiera puede copiar el aspecto de una página.',
        },
      ],
      choices: [
        {
          label: {
            en: 'Close the page and risk my account',
            es: 'Cerrar la página y arriesgar mi cuenta',
          },
          target: 'closed',
        },
        {
          label: { en: 'Sign in to keep my photos', es: 'Entrar para conservar mis fotos' },
          target: 'code',
        },
      ],
    },
    code: {
      screen: 'webCode',
      clock: true,
      title: { en: 'Now it asks for a code', es: 'Ahora te pide un código' },
      text: [
        {
          en: 'You typed your password, and a message with a code has just arrived on your phone. What do you do?',
          es: 'Has escrito tu contraseña y te acaba de llegar un mensaje con un código. ¿Qué haces?',
        },
      ],
      choices: [
        {
          label: { en: 'Enter the code to finish', es: 'Escribir el código para terminar' },
          target: 'lost',
        },
        {
          label: { en: 'Close the page without finishing', es: 'Cerrar la página sin terminar' },
          target: 'stopped',
        },
      ],
    },
    timeout: {
      screen: 'notices',
      ending: 'safe',
      tag: { en: 'The hurry was fake', es: 'La prisa era mentira' },
      title: { en: 'Time ran out, and nothing happened', es: 'Se acabó el tiempo y no ha pasado nada' },
      text: [
        {
          en: "Nobody closed your account. The scammer invented the deadline so that you wouldn't stop to think.",
          es: 'Nadie ha cerrado tu cuenta. El estafador se inventó la hora límite para que no te pararas a pensar.',
        },
        {
          en: "If you had already typed your password, change it now in the real app. If not, you don't need to do anything.",
          es: 'Si ya habías escrito tu contraseña, cámbiala ahora en la app de verdad. Si no, no tienes que hacer nada.',
        },
      ],
    },
    lost: {
      screen: 'friends',
      ending: 'unsafe',
      tag: { en: 'They got your account', es: 'Han conseguido tu cuenta' },
      title: { en: 'They are now inside your account', es: 'Ya están dentro de tu cuenta' },
      text: [
        {
          en: 'With your password and the code, the scammer signed in as you. Now they are asking your friends for money.',
          es: 'Con tu contraseña y el código, el estafador ha entrado como si fueras tú. Ahora les pide dinero a tus amigos.',
        },
        {
          en: "If this ever happens to you: open the real app and use “I can't sign in” to recover your account. Phone your friends and family to warn them, and change that password everywhere you used it.",
          es: 'Si alguna vez te pasa: abre la app de verdad y usa «No puedo entrar» para recuperar tu cuenta. Llama a tus amigos y familiares para avisarlos, y cambia esa contraseña en todos los sitios donde la uses.',
        },
      ],
    },
    stopped: {
      screen: 'security',
      ending: 'safe',
      tag: { en: 'Your account is safe, for now', es: 'Tu cuenta está a salvo, por ahora' },
      title: { en: 'You stopped just in time', es: 'Has parado justo a tiempo' },
      text: [
        {
          en: "Without the code, they couldn't get in. The message said “new device”: that was the scammer's, not yours.",
          es: 'Sin el código no han podido entrar. El mensaje decía «dispositivo nuevo»: era el del estafador, no el tuyo.',
        },
        {
          en: 'They do have your password, so change it now in the real app, and anywhere else you use the same one.',
          es: 'Pero sí tienen tu contraseña. Cámbiala ahora en la app de verdad y en cualquier otro sitio donde uses la misma.',
        },
      ],
    },
    closed: {
      screen: 'email',
      ending: 'safe',
      tag: { en: 'Your account is safe', es: 'Tu cuenta está a salvo' },
      title: { en: 'Well done, you closed it', es: 'Muy bien, la has cerrado' },
      text: [
        {
          en: "You didn't type anything, so they got nothing. Just opening a page like this is rarely a problem. The danger is what you type in it.",
          es: 'No has escrito nada, así que no han conseguido nada. Abrir una página así casi nunca es un problema. El peligro está en lo que escribes en ella.',
        },
        {
          en: "If you're still worried, open the LookAtMe app yourself and look for a notice there.",
          es: 'Si sigues con dudas, abre tú la app de Postureo y busca allí el aviso.',
        },
      ],
    },
    checked: {
      screen: 'notices',
      ending: 'safe',
      tag: { en: 'Best choice', es: 'La mejor opción' },
      title: { en: 'There is no problem with your account', es: 'Tu cuenta no tiene ningún problema' },
      text: [
        {
          en: 'You opened the app yourself, and everything is fine. The email was a lie.',
          es: 'Has abierto tú la app y todo está bien. El correo era mentira.',
        },
        {
          en: 'This is the safe way to check any message like this. If you still have doubts, look for help inside the app, never through the email.',
          es: 'Esta es la forma segura de comprobar cualquier mensaje así. Si te quedan dudas, busca ayuda dentro de la app, nunca a través del correo.',
        },
      ],
    },
    ignored: {
      screen: 'email',
      ending: 'safe',
      tag: { en: 'Your account is safe', es: 'Tu cuenta está a salvo' },
      title: { en: 'The scammer got nothing', es: 'El estafador no ha conseguido nada' },
      text: [
        {
          en: "You didn't press the button, so your account is safe. And nobody will close it in 24 hours.",
          es: 'No has pulsado el botón, así que tu cuenta está a salvo. Y nadie la va a cerrar en 24 horas.',
        },
        {
          en: 'For peace of mind, open the app yourself and check that there are no notices.',
          es: 'Para tu tranquilidad, abre tú la app y comprueba que no hay avisos.',
        },
      ],
    },
  },
  phone: {
    sender: { text: { en: 'LookAtMe Support', es: 'Ayuda de Postureo' } },
    address: {
      text: { en: 'help@lookatme-support.example', es: 'ayuda@postureo-soporte.example' },
      sign: 1,
    },
    subject: [
      { text: { en: 'Your account will be closed ', es: 'Tu cuenta se cerrará ' } },
      { text: { en: 'in 24 hours', es: 'en 24 horas' }, sign: 2 },
    ],
    body: [
      [
        {
          text: { en: 'Someone has reported your account.', es: 'Alguien ha denunciado tu cuenta.' },
        },
      ],
      [
        { text: { en: "If you don't confirm it is yours, ", es: 'Si no confirmas que es tuya, ' } },
        {
          text: {
            en: 'you will lose your 1,248 photos and 312 friends',
            es: 'perderás tus 1.248 fotos y tus 312 amigos',
          },
          sign: 3,
        },
        { text: { en: '.', es: '.' } },
      ],
    ],
    button: { text: { en: 'Confirm my account', es: 'Confirmar mi cuenta' }, sign: 4, target: 'signIn' },
    reply: {
      en: "Hello, I haven't done anything wrong. Can you help me?",
      es: 'Hola, yo no he hecho nada malo. ¿Me pueden ayudar?',
    },
    answer: {
      en: 'Hello. To keep your account, press the button in our email. You have 2 hours left.',
      es: 'Hola. Para conservar su cuenta, pulse el botón de nuestro correo. Le quedan 2 horas.',
    },
    web: {
      address: { en: 'lookatme-support.example/login', es: 'postureo-soporte.example/entrar' },
      text: { en: 'Sign in to keep your account', es: 'Inicia sesión para conservar tu cuenta' },
      fields: [{ en: 'Email or phone', es: 'Correo o teléfono' }, { en: 'Password', es: 'Contraseña' }],
      button: { en: 'Sign in', es: 'Entrar' },
      codeText: { en: 'Enter the code we have sent you', es: 'Escribe el código que te hemos enviado' },
      codeField: { en: '6-digit code', es: 'Código de 6 cifras' },
    },
    code: {
      from: { en: 'LookAtMe', es: 'Postureo' },
      text: {
        en: 'Code 553 019 to sign in on a new device. Never share it with anyone.',
        es: 'Código 553 019 para entrar desde un dispositivo nuevo. No lo compartas nunca con nadie.',
      },
    },
    friends: {
      name: { en: 'A friend of yours', es: 'Una amiga tuya' },
      label: { en: 'Message sent from your account', es: 'Mensaje enviado desde tu cuenta' },
      request: {
        en: "Hi! I'm in trouble. Can you lend me €300 today? I'll give it back tomorrow.",
        es: '¡Hola! Tengo un problema. ¿Me prestas 300\u00a0€ hoy? Mañana te los devuelvo.',
      },
      answer: { en: 'Of course! Where do I send it?', es: '¡Claro! ¿Adónde te los envío?' },
    },
    notices: {
      title: { en: 'Notices', es: 'Avisos' },
      allGood: { en: 'Your account: everything is fine', es: 'Tu cuenta: todo está bien' },
      list: [
        {
          text: { en: 'Carmen likes your photo', es: 'A Carmen le gusta tu foto' },
          when: { en: 'Yesterday', es: 'Ayer' },
        },
        {
          text: { en: "It's Luis's birthday", es: 'Es el cumpleaños de Luis' },
          when: { en: 'Today', es: 'Hoy' },
        },
      ],
    },
    security: {
      title: { en: 'Security', es: 'Seguridad' },
      action: { en: 'Change password', es: 'Cambiar la contraseña' },
      when: { en: 'Do this now', es: 'Hazlo ahora' },
      status: { en: 'Two-step verification: on', es: 'Verificación en dos pasos: activada' },
    },
  },
  todo: {
    intro: {
      en: "Don't press the button. Check for yourself:",
      es: 'No pulses el botón. Compruébalo por tu cuenta:',
    },
    ways: [
      {
        picture: 'socialApp',
        title: { en: 'Open the app yourself', es: 'Abre tú la app' },
        text: {
          en: "Open it as you always do. If there is a real problem, you'll see a notice there.",
          es: 'Ábrela como siempre. Si hay un problema de verdad, verás un aviso allí.',
        },
      },
      {
        picture: 'padlock',
        title: { en: 'Already typed your password?', es: '¿Ya has escrito tu contraseña?' },
        text: {
          en: 'Change it straight away in the real app, and anywhere else you use the same one.',
          es: 'Cámbiala enseguida en la app de verdad y en cualquier otro sitio donde uses la misma.',
        },
      },
    ],
    note: {
      en: 'If there is no notice in the app, delete the email.',
      es: 'Si en la app no hay ningún aviso, borra el correo.',
    },
  },
  signs: [
    {
      title: { en: 'The address is strange.', es: 'La dirección es rara.' },
      text: {
        en: 'It says “lookatme-support”, not the address LookAtMe really uses. But even a good-looking address is not proof.',
        es: 'Dice «postureo-soporte», no la dirección que usa Postureo de verdad. Pero una dirección que parece buena tampoco demuestra nada.',
      },
    },
    {
      title: { en: 'It rushes you.', es: 'Te mete prisa.' },
      text: {
        en: "You only get 24 hours. They don't want you to stop and think, or ask someone.",
        es: 'Solo te dan 24 horas. No quieren que te pares a pensar ni que preguntes a alguien.',
      },
      main: true,
    },
    {
      title: { en: 'It scares you.', es: 'Te asusta.' },
      text: {
        en: 'Losing your photos and friends would upset anyone.',
        es: 'Perder tus fotos y a tus amigos preocuparía a cualquiera.',
      },
    },
    {
      title: { en: 'It gives you a button to sign in.', es: 'Te da un botón para entrar.' },
      text: {
        en: "The button takes you to the scammer's page, which keeps whatever you type.",
        es: 'El botón te lleva a la página del estafador, que se queda con todo lo que escribas.',
      },
    },
  ],
  messages: [
    {
      scam: true,
      from: { en: 'Email service', es: 'Servicio de correo' },
      text: {
        en: 'Your mailbox is full and will stop working today. Sign in here to get more space:',
        es: 'Tu buzón está lleno y dejará de funcionar hoy. Entra aquí para tener más espacio:',
      },
      link: { en: 'mail-space.example', es: 'espacio-correo.example' },
      why: {
        en: "It rushes you and gives you a link to sign in. Open your email as you always do: if it's really full, you'll see it there.",
        es: 'Te mete prisa y te da un enlace para entrar. Abre tu correo como siempre: si está lleno de verdad, lo verás allí.',
      },
    },
    {
      scam: false,
      from: { en: 'LookAtMe', es: 'Postureo' },
      context: {
        en: 'You have just signed in on your new phone.',
        es: 'Acabas de entrar en tu cuenta desde tu móvil nuevo.',
      },
      text: {
        en: "New sign-in to your account from a phone. If it was you, you don't need to do anything.",
        es: 'Nuevo inicio de sesión en tu cuenta desde un móvil. Si has sido tú, no tienes que hacer nada.',
      },
      why: {
        en: "It fits what you have just done, and it doesn't ask you for anything. If it hadn't been you, you would open the app yourself and change your password.",
        es: 'Encaja con lo que acabas de hacer y no te pide nada. Si no hubieras sido tú, abrirías tú la app y cambiarías la contraseña.',
      },
    },
    {
      scam: true,
      from: { en: 'Carmen (friend)', es: 'Carmen (amiga)' },
      text: { en: 'Is this you in this video??', es: '¿¿Eres tú en este vídeo??' },
      link: { en: 'lookatme-video.example', es: 'postureo-video.example' },
      why: {
        en: "It makes you curious so that you press. Carmen's account may have been stolen. Phone her and ask.",
        es: 'Te da curiosidad para que pulses. Puede que le hayan robado la cuenta a Carmen. Llámala y pregúntale.',
      },
    },
    {
      scam: true,
      from: { en: 'TV and films', es: 'Series y películas' },
      text: {
        en: "We couldn't charge your card. Your subscription ends tonight. Update your card here:",
        es: 'No hemos podido cobrar en tu tarjeta. Tu suscripción termina esta noche. Actualiza tu tarjeta aquí:',
      },
      link: { en: 'tv-payment.example', es: 'pago-tv.example' },
      why: {
        en: 'It rushes you and asks for your card through a link. If you have a subscription, check it in the app on your TV or phone.',
        es: 'Te mete prisa y te pide la tarjeta con un enlace. Si tienes una suscripción, míralo en la app de tu tele o tu móvil.',
      },
    },
    {
      scam: false,
      from: { en: 'LookAtMe', es: 'Postureo' },
      context: {
        en: 'You changed your password a minute ago.',
        es: 'Has cambiado tu contraseña hace un minuto.',
      },
      text: {
        en: "Your password has been changed. If it wasn't you, open the app and check your account.",
        es: 'Tu contraseña ha cambiado. Si no has sido tú, abre la app y revisa tu cuenta.',
      },
      why: {
        en: 'You were expecting it, and it has no link. It tells you to open the app yourself, which is the safe way.',
        es: 'Lo esperabas y no lleva ningún enlace. Te dice que abras tú la app, que es la forma segura.',
      },
    },
  ],
  moral: {
    text: {
      en: "It's the same lesson for your bank, your email or your social media: don't go in through the message. Go in as you always do.",
      es: 'La lección es la misma para tu banco, tu correo o tus redes sociales: no entres desde el mensaje. Entra como siempre.',
    },
    unsure: {
      en: 'Not sure? Ask someone in your family before you type anything.',
      es: '¿Tienes dudas? Pregunta a alguien de tu familia antes de escribir nada.',
    },
  },
};
