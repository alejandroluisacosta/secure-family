// "A payment you didn't make": a bank text with a number to call, then a caller who asks for a code.
// See ../games.js for what each field means.

export const fakeCharge = {
  id: 'charge',
  slug: 'fake-charge',
  name: { en: "A payment you didn't make", es: 'Un pago que no has hecho' },
  teaser: {
    en: 'A text from your bank says someone is spending your money.',
    es: 'Un mensaje de tu banco dice que alguien está gastando tu dinero.',
  },
  preview: {
    from: { en: 'Lirio Bank', es: 'Banco Lirio' },
    text: {
      en: ['A payment of ', '€489.90', ' is being processed'],
      es: ['Se está tramitando un pago de ', '489,90\u00a0€'],
    },
  },
  tag: { en: 'Practice message', es: 'Mensaje de práctica' },
  clockLabel: { en: 'Time left to cancel', es: 'Tiempo para anularlo' },
  first: 'message',
  timeout: 'timeout',
  steps: {
    message: {
      screen: 'sms',
      title: { en: 'You get this text message', es: 'Recibes este mensaje' },
      text: [
        {
          en: "You don't remember buying anything. What would you do?",
          es: 'No recuerdas haber comprado nada. ¿Qué harías?',
        },
      ],
      choices: [
        {
          label: { en: "Reply “It wasn't me!”", es: 'Contestar «¡No he sido yo!»' },
          target: 'ring',
        },
        {
          label: { en: "Look at my account in the bank's app", es: 'Mirar mi cuenta en la app del banco' },
          target: 'checked',
        },
        {
          label: { en: 'Call now to stop the payment', es: 'Llamar ya para parar el pago' },
          target: 'call',
        },
        { label: { en: 'Leave it for later', es: 'Dejarlo para luego' }, target: 'ignored' },
      ],
    },
    ring: {
      screen: 'ring',
      title: { en: 'Your phone rings straight away', es: 'Te llaman enseguida' },
      text: [
        {
          en: "You answered the message, so now they know someone is reading. The screen says it's your bank.",
          es: 'Has contestado al mensaje, así que ya saben que alguien lo está leyendo. En la pantalla pone que es tu banco.',
        },
      ],
      choices: [
        { label: { en: 'Answer and sort it out', es: 'Contestar y aclararlo' }, target: 'call' },
        { label: { en: 'Let it ring', es: 'Dejar que suene' }, target: 'declined' },
      ],
    },
    call: {
      screen: 'call',
      clock: true,
      title: { en: 'She sounds kind and professional', es: 'Parece amable y profesional' },
      text: [
        {
          en: 'While you talk, a message with a code arrives. What do you do?',
          es: 'Mientras habláis, te llega un mensaje con un código. ¿Qué haces?',
        },
      ],
      choices: [
        {
          label: { en: 'Ask her about that message first', es: 'Preguntarle antes por ese mensaje' },
          target: 'hurry',
        },
        {
          label: {
            en: 'Give her the code to cancel the payment',
            es: 'Darle el código para anular el pago',
          },
          target: 'lost',
        },
        {
          label: {
            en: 'Hang up and risk losing the €489.90',
            es: 'Colgar y arriesgarme a perder los 489,90\u00a0€',
          },
          target: 'hungUp',
        },
      ],
    },
    hurry: {
      screen: 'callHurry',
      clock: true,
      title: { en: 'Now she is in a hurry', es: 'Ahora tiene prisa' },
      text: [{ en: 'What do you do?', es: '¿Qué haces?' }],
      choices: [
        {
          label: {
            en: 'Hang up and risk losing the €489.90',
            es: 'Colgar y arriesgarme a perder los 489,90\u00a0€',
          },
          target: 'hungUp',
        },
        {
          label: {
            en: 'Give her the code to cancel the payment',
            es: 'Darle el código para anular el pago',
          },
          target: 'lost',
        },
      ],
    },
    timeout: {
      screen: 'bank',
      ending: 'safe',
      tag: { en: 'The hurry was fake', es: 'La prisa era mentira' },
      title: { en: 'Time ran out, and nothing happened', es: 'Se acabó el tiempo y no ha pasado nada' },
      text: [
        {
          en: 'The call ended and your money is still there. There was never a payment to cancel, so there was never a deadline either.',
          es: 'La llamada se ha cortado y tu dinero sigue ahí. No había ningún pago que anular, así que tampoco había ninguna hora límite.',
        },
        {
          en: 'The clock was part of the trick. When someone rushes you, taking your time is what protects you.',
          es: 'El reloj era parte del engaño. Cuando alguien te mete prisa, tomarte tu tiempo es lo que te protege.',
        },
      ],
    },
    lost: {
      screen: 'bankLost',
      ending: 'unsafe',
      tag: { en: 'They got the code', es: 'Han conseguido el código' },
      title: { en: 'The money is gone', es: 'El dinero ya no está' },
      text: [
        {
          en: "The code didn't cancel anything. It approved a transfer of €2,400 to the scammer. There was never a €489.90 payment.",
          es: 'El código no anulaba nada. Servía para aprobar una transferencia de 2.400\u00a0€ al estafador. El pago de 489,90\u00a0€ nunca existió.',
        },
        {
          en: 'If this ever happens to you: call your bank straight away on the number on your card, then report it to the police. It happens to careful people too, and acting fast can help.',
          es: 'Si alguna vez te pasa: llama enseguida a tu banco al número que aparece en tu tarjeta y después denúncialo a la policía. También les pasa a personas prudentes, y actuar rápido puede ayudar.',
        },
      ],
    },
    hungUp: {
      screen: 'sms',
      ending: 'safe',
      tag: { en: 'Your money is safe', es: 'Tu dinero está a salvo' },
      title: { en: 'Well done, you hung up', es: 'Muy bien, has colgado' },
      text: [
        {
          en: "That was the right moment. Without the code, she can't move your money. You don't need to be polite to someone who rushes you.",
          es: 'Era el momento justo. Sin el código, no puede mover tu dinero. No hace falta ser amable con quien te mete prisa.',
        },
        {
          en: 'Next, call your bank on the number on your card and tell them what happened.',
          es: 'Después, llama a tu banco al número que aparece en tu tarjeta y cuéntales lo que ha pasado.',
        },
      ],
    },
    checked: {
      screen: 'bank',
      ending: 'safe',
      tag: { en: 'Best choice', es: 'La mejor opción' },
      title: { en: 'No sign of that payment', es: 'Ni rastro de ese pago' },
      text: [
        {
          en: "You opened your bank's app yourself, and there is no €489.90 payment. The message was a lie.",
          es: 'Has abierto tú la app de tu banco y no hay ningún pago de 489,90\u00a0€. El mensaje era mentira.',
        },
        {
          en: 'This is the safe way to check, whether the message is real or not. If you still have doubts, call the number on your card.',
          es: 'Esta es la forma segura de comprobarlo, sea verdadero o no el mensaje. Si te quedan dudas, llama al número que aparece en tu tarjeta.',
        },
      ],
    },
    declined: {
      screen: 'smsReplied',
      ending: 'safe',
      tag: { en: 'Your money is safe', es: 'Tu dinero está a salvo' },
      title: { en: "Good, you didn't answer", es: 'Bien, no has contestado' },
      text: [
        {
          en: "Even if the screen says it's your bank, the name can be faked. If the bank really needs you, you can call them.",
          es: 'Aunque en la pantalla ponga que es tu banco, el nombre se puede falsificar. Si el banco te necesita de verdad, puedes llamar tú.',
        },
        {
          en: "Next, check your account in the bank's app.",
          es: 'Después, revisa tu cuenta en la app del banco.',
        },
      ],
    },
    ignored: {
      screen: 'sms',
      ending: 'safe',
      tag: { en: 'Your money is safe', es: 'Tu dinero está a salvo' },
      title: { en: 'The scammer got nothing', es: 'El estafador no ha conseguido nada' },
      text: [
        {
          en: "Not rushing kept you safe. One more step would give you peace of mind: check your account in the bank's app.",
          es: 'No darte prisa te ha protegido. Para tu tranquilidad, un paso más: revisa tu cuenta en la app del banco.',
        },
        {
          en: 'That way, if a strange payment were ever real, you would notice.',
          es: 'Así, si algún día un pago extraño fuera real, te darías cuenta.',
        },
      ],
    },
  },
  phone: {
    sender: { text: { en: 'Lirio Bank', es: 'Banco Lirio' }, sign: 1 },
    sms: [
      { text: { en: 'Lirio Bank: ', es: 'Banco Lirio: ' } },
      {
        text: {
          en: 'a payment of €489.90 to MEGAVOLT STORE',
          es: 'se está tramitando un pago de 489,90\u00a0€ en MEGAVOLT STORE',
        },
        sign: 2,
      },
      { text: { en: ' is being processed. Not you? Call ', es: '. ¿No has sido tú? Llama al ' } },
      { text: { en: '555 01 42', es: '555 01 42' }, sign: 3, target: 'call' },
      { text: { en: ' ', es: ' ' } },
      { text: { en: 'within 30 minutes', es: 'antes de 30 minutos' }, sign: 4 },
      { text: { en: ' to cancel it.', es: ' para anularlo.' } },
    ],
    reply: { en: "It wasn't me!", es: '¡No he sido yo!' },
    caller: { en: '“Security Department”', es: '«Departamento de Seguridad»' },
    calling: { en: 'is calling you', es: 'te está llamando' },
    onCall: { en: 'On the phone', es: 'En llamada' },
    speech: [
      {
        en: "Hello, this is Marta from the bank's security team. Don't worry, I can stop that payment for you.",
        es: 'Hola, soy Marta, del equipo de seguridad del banco. No se preocupe, yo le anulo ese pago.',
      },
      {
        en: "I've just sent you a code. Read it to me and it's cancelled.",
        es: 'Le acabo de enviar un código. Léamelo y queda anulado.',
      },
    ],
    code: {
      from: { en: 'Lirio Bank', es: 'Banco Lirio' },
      text: {
        en: 'Code 718 204 to confirm a transfer of €2,400. Never share this code.',
        es: 'Código 718 204 para confirmar una transferencia de 2.400\u00a0€. No compartas nunca este código.',
      },
    },
    question: { en: 'Why does it say “transfer”?', es: '¿Por qué pone «transferencia»?' },
    answer: {
      en: "That's just how our system writes it. But please hurry: in two minutes I won't be able to help you.",
      es: 'Es solo la forma en que lo escribe el sistema. Pero dese prisa: en dos minutos ya no podré ayudarle.',
    },
    balanceLabel: { en: 'Your balance', es: 'Tu saldo' },
    balance: { en: '€3,120.45', es: '3.120,45\u00a0€' },
    balanceLost: { en: '€720.45', es: '720,45\u00a0€' },
    movementsLabel: { en: 'Latest movements', es: 'Últimos movimientos' },
    movements: [
      {
        name: { en: 'Supermarket', es: 'Supermercado' },
        amount: { en: '−€42.10', es: '−42,10\u00a0€' },
      },
      { name: { en: 'Pension', es: 'Pensión' }, amount: { en: '+€1,240.00', es: '+1.240,00\u00a0€' } },
      { name: { en: 'Electricity', es: 'Luz' }, amount: { en: '−€58.75', es: '−58,75\u00a0€' } },
    ],
    stolen: {
      name: { en: 'Transfer to an unknown account', es: 'Transferencia a una cuenta desconocida' },
      amount: { en: '−€2,400.00', es: '−2.400,00\u00a0€' },
    },
  },
  todo: {
    intro: {
      en: 'Leave the message alone and check for yourself. There are two safe ways:',
      es: 'Deja el mensaje y compruébalo por tu cuenta. Hay dos formas seguras:',
    },
    ways: [
      {
        picture: 'bankApp',
        title: { en: "Open your bank's app", es: 'Abre la app de tu banco' },
        text: {
          en: 'Open it as you always do, not from the message.',
          es: 'Ábrela como siempre, no desde el mensaje.',
        },
      },
      {
        picture: 'card',
        title: { en: 'Call the number on your card', es: 'Llama al número de tu tarjeta' },
        text: {
          en: "It's printed on the card itself, so you know it's your bank's.",
          es: 'Está impreso en la propia tarjeta, así que sabes que es el de tu banco.',
        },
      },
    ],
    note: {
      en: "If something is wrong, you'll see it there. If nothing is wrong, you can delete the message.",
      es: 'Si pasa algo, lo verás ahí. Si no pasa nada, puedes borrar el mensaje.',
    },
  },
  signs: [
    {
      title: { en: 'The name proves nothing.', es: 'El nombre no demuestra nada.' },
      text: {
        en: "Scammers can make a message show your bank's name.",
        es: 'Los estafadores pueden hacer que en el mensaje aparezca el nombre de tu banco.',
      },
    },
    {
      title: { en: 'It scares you.', es: 'Te asusta.' },
      text: {
        en: "A large payment you don't recognise makes anyone nervous.",
        es: 'Un pago grande que no reconoces pone nervioso a cualquiera.',
      },
    },
    {
      title: { en: 'It gives you the number to call.', es: 'Te da el número al que llamar.' },
      text: {
        en: 'That number takes you to the scammer, not to your bank.',
        es: 'Ese número te lleva al estafador, no a tu banco.',
      },
    },
    {
      title: { en: 'It rushes you.', es: 'Te mete prisa.' },
      text: {
        en: "They don't want you to stop and think, or ask someone.",
        es: 'No quieren que te pares a pensar ni que preguntes a alguien.',
      },
      main: true,
    },
  ],
  messages: [
    {
      scam: true,
      from: { en: 'Parcels', es: 'Paquetería' },
      text: {
        en: 'Your parcel is being held. Pay €1.99 today or it will be returned:',
        es: 'Tu paquete está retenido. Paga 1,99\u00a0€ hoy o será devuelto:',
      },
      link: { en: 'parcel-payment.example', es: 'envio-pago.example' },
      why: {
        en: "It rushes you and gives you a link to pay. The small amount is bait: they want your card details. Check your order in the shop's own app.",
        es: 'Te mete prisa y te da un enlace para pagar. La cantidad pequeña es el cebo: quieren los datos de tu tarjeta. Mira tu pedido en la app de la tienda.',
      },
    },
    {
      scam: false,
      from: { en: 'Dental clinic', es: 'Clínica dental' },
      context: { en: 'You booked this appointment last week.', es: 'Pediste esta cita la semana pasada.' },
      text: {
        en: 'Reminder: you have an appointment on Tuesday at 10:30. See you soon!',
        es: 'Recordatorio: tienes cita el martes a las 10:30. ¡Te esperamos!',
      },
      why: {
        en: "You were expecting it, and it doesn't ask for money, details or a quick decision.",
        es: 'Lo esperabas, y no te pide dinero, ni datos, ni que decidas con prisa.',
      },
    },
    {
      scam: true,
      from: { en: 'Unknown number', es: 'Número desconocido' },
      text: {
        en: 'Hi Mum, my phone broke and this is my new number. I have to pay a bill today. Can you send me €600?',
        es: 'Hola mamá, se me ha roto el móvil y este es mi número nuevo. Tengo que pagar una factura hoy. ¿Me envías 600\u00a0€?',
      },
      why: {
        en: 'A new number, money and a hurry. Call your child on their usual number before doing anything.',
        es: 'Un número nuevo, dinero y prisa. Llama a tu hijo o hija a su número de siempre antes de hacer nada.',
      },
    },
    {
      scam: false,
      from: { en: 'Lirio Bank', es: 'Banco Lirio' },
      context: {
        en: "You have just tried to pay in a shop and the card didn't work.",
        es: 'Acabas de intentar pagar en una tienda y la tarjeta no ha funcionado.',
      },
      text: {
        en: 'Your card payment of €64.20 was declined. You can see the details in your app.',
        es: 'Tu pago con tarjeta de 64,20\u00a0€ ha sido rechazado. Puedes ver los detalles en tu app.',
      },
      why: {
        en: 'It fits what just happened, and it gives no link or number. Even so, you check it the same safe way: by opening the app yourself.',
        es: 'Encaja con lo que acaba de pasar y no te da ningún enlace ni número. Aun así, se comprueba de la misma forma segura: abriendo tú la app.',
      },
    },
    {
      scam: true,
      from: { en: 'Account support', es: 'Ayuda de tu cuenta' },
      text: {
        en: 'Your account will be closed in 24 hours for breaking our rules. Confirm your password here:',
        es: 'Tu cuenta se cerrará en 24 horas por incumplir las normas. Confirma tu contraseña aquí:',
      },
      link: { en: 'account-help.example', es: 'cuenta-ayuda.example' },
      why: {
        en: "It scares you, rushes you and asks for your password through a link. If you're worried, open the app yourself and look for the notice there.",
        es: 'Te asusta, te mete prisa y te pide la contraseña con un enlace. Si te preocupa, abre tú la app y busca el aviso allí.',
      },
    },
  ],
  moral: {
    text: {
      en: "You don't need to know whether a message is real. Open the app or call the number you already have, and you'll be safe either way.",
      es: 'No hace falta que sepas si un mensaje es verdadero. Abre la app o llama al número que ya tienes, y estarás a salvo en cualquier caso.',
    },
    unsure: {
      en: 'Not sure? Ask someone in your family before you do anything. A real bank will never mind waiting.',
      es: '¿Tienes dudas? Pregunta a alguien de tu familia antes de hacer nada. A un banco de verdad no le importará esperar.',
    },
  },
};
