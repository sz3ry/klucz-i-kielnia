const THANKS = '/kontakt/dziekujemy/';
const ERROR = '/kontakt/blad/';

function redirect(path: string): Response {
  return new Response(null, { status: 303, headers: { Location: path } });
}

function field(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === 'string' ? value.trim() : '';
}

/** Validates the contact form. Stores and sends nothing (demo site). */
export async function handleContact(request: Request): Promise<Response> {
  if (request.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } });
  }

  const type = (request.headers.get('Content-Type') ?? '').toLowerCase();
  if (!type.startsWith('application/x-www-form-urlencoded') && !type.startsWith('multipart/form-data')) {
    return new Response('Unsupported Media Type', { status: 415 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return new Response('Bad Request', { status: 400 });
  }

  if (field(form, 'firma_www') !== '') return redirect(THANKS);

  const imie = field(form, 'imie');
  const telefon = field(form, 'telefon');
  const email = field(form, 'email');
  const wiadomosc = field(form, 'wiadomosc');
  const zgoda = field(form, 'zgoda');

  const valid =
    imie.length >= 1 &&
    imie.length <= 100 &&
    telefon.length <= 50 &&
    email.length <= 200 &&
    (telefon !== '' || email !== '') &&
    wiadomosc.length >= 10 &&
    wiadomosc.length <= 2000 &&
    zgoda !== '';

  return redirect(valid ? THANKS : ERROR);
}
