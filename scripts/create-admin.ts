import { createInterface } from 'node:readline';
import { hashPassword } from '../src/lib/auth/password.ts';
import { prisma } from '../src/lib/db.ts';

const MIN_PASSWORD_LENGTH = 12;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function ask(question: string): Promise<string> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

function askHidden(question: string): Promise<string> {
  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: true,
  });
  const muted = rl as unknown as { _writeToOutput: (text: string) => void };

  return new Promise((resolve) => {
    process.stdout.write(question);
    muted._writeToOutput = () => {};
    rl.question('', (answer) => {
      rl.close();
      process.stdout.write('\n');
      resolve(answer);
    });
  });
}

async function main() {
  const email = (process.env.ADMIN_EMAIL ?? (await ask('Email admin : ')))
    .trim()
    .toLowerCase();
  if (!EMAIL_PATTERN.test(email)) {
    throw new Error('Adresse email invalide.');
  }

  let password = process.env.ADMIN_PASSWORD;
  if (!password) {
    password = await askHidden('Mot de passe : ');
    const confirmation = await askHidden('Confirmer le mot de passe : ');
    if (password !== confirmation) {
      throw new Error('Les mots de passe ne correspondent pas.');
    }
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(
      `Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.`,
    );
  }

  const passwordHash = await hashPassword(password);
  const existing = await prisma.user.findUnique({ where: { email } });

  await prisma.user.upsert({
    where: { email },
    create: { email, passwordHash },
    update: { passwordHash },
  });

  console.log(
    existing
      ? `Mot de passe mis à jour pour ${email}.`
      : `Compte admin créé : ${email}.`,
  );
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
