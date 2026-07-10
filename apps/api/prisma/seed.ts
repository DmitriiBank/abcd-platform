import { PrismaClient, CourseFormat, CourseLevel } from '@prisma/client';

const prisma = new PrismaClient();

// PDF prices are whole rubles; the schema stores minor units (kopecks).
const rub = (n: number) => n * 100;

const COURSE_SLUG = 'exocad-digital-modeling';

async function main() {
  const course = await prisma.course.upsert({
    where: { slug: COURSE_SLUG },
    update: {},
    create: {
      title: 'Цифровое моделирование в Exocad',
      slug: COURSE_SLUG,
      subtitle: 'START · PRO · MASTER',
      description:
        'Онлайн-обучение цифровому моделированию ортопедических конструкций для зубных техников, врачей-ортопедов, CAD/CAM-специалистов и начинающих. Реальные клинические случаи — от первого заказа до full-arch, HIP, депрограмматоров и сплинтов.',
      shortDescription:
        'Авторский курс по цифровому моделированию в Exocad — от первого заказа до продвинутых протоколов.',
      category: 'CAD/CAM',
      format: CourseFormat.ONLINE,
      level: CourseLevel.ALL_LEVELS,
      language: 'ru',
      currency: 'RUB',
      durationHours: 72,
      groupSize: 'До 3 человек',
      price: rub(149000),
      oldPrice: rub(205000),
      discountLabel: 'Спец-цена первого потока',
      isPublished: true,
      audience: [
        {
          who: 'Зубным техникам',
          what: 'перейти в цифровое моделирование и уверенно работать в Exocad.',
        },
        {
          who: 'Врачам-ортопедам',
          what: 'понимать цифровой протокол, контролировать CAD/CAM-результат и взаимодействовать с лабораторией.',
        },
        {
          who: 'CAD/CAM-специалистам',
          what: 'систематизировать знания и закрыть пробелы в моделировании.',
        },
        {
          who: 'Начинающим пользователям',
          what: 'стартовать с нуля по понятному пошаговому алгоритму.',
        },
        {
          who: 'Опытным пользователям',
          what: 'перейти к сложным кейсам: импланты, full-arch, Smile Design, HIP, сплинты.',
        },
      ],
      outcomes: [
        'Несъёмные реставрации: коронки, временные, вкладки, накладки, мосты',
        'Margin / finish line, cement gap, путь введения, компенсация фрезы, контакты',
        'Модели для 3D-печати: removable die, десна, штампики, аналоги имплантов',
        'Конструкции на имплантах: ti-base, индивидуальные абатменты, screw-retained, винтовые мосты',
        'Full-arch на multi-unit abutments; HIP-плоскость и виртуальная гипсовка',
      ],
      includes: [
        'Все практические занятия — на реальных клинических случаях',
        'Проверка домашних заданий с обратной связью',
        'Личное портфолио работ, собранное за курс',
        'Чат поддержки на время курса и 2 недели после',
        'Именной сертификат о прохождении авторского курса Анастасии Банк',
      ],
      requirements: [
        'Компьютер или ноутбук, подходящий для Exocad',
        'Установленная программа Exocad',
        'Мышь (желательно не трекпад)',
        'Стабильный интернет и возможность демонстрации экрана',
      ],
      paymentTerms: [
        'Цены указаны за одного ученика.',
        'Место в группе бронируется после предоплаты 50%.',
        'Оставшиеся 50% оплачиваются в середине курса.',
        'При отмене менее чем за 48 часов до старта предоплата не возвращается, но может быть перенесена.',
        'Нужен ПК с установленным Exocad. Лицензия Exocad в стоимость не входит.',
      ],
    },
  });

  // Rebuild child records idempotently.
  await prisma.courseModule.deleteMany({ where: { courseId: course.id } });
  await prisma.coursePackage.deleteMany({ where: { courseId: course.id } });
  await prisma.addOnService.deleteMany({ where: { courseId: course.id } });

  await prisma.courseModule.createMany({
    data: [
      {
        courseId: course.id,
        name: 'START',
        slug: 'start',
        order: 1,
        price: rub(55000),
        meta: '8 занятий · 24 часа',
        tagline: 'База Exocad и конструкции на естественных зубах',
        topics: [
          'Настройка Exocad, workflow, форматы файлов',
          'Заказ-наряд и проверка сканов',
          'Анатомия зубов и одиночная коронка (margin, cement gap, путь введения)',
          'Временные коронки: PMMA / provisional',
          'Цирконий, inlay / onlay / overlay, E.max',
          'Мосты, понтики и коннекторы',
        ],
        result:
          'Ученик самостоятельно создаёт проект, проверяет сканы, моделирует одиночные реставрации и простые мосты.',
      },
      {
        courseId: course.id,
        name: 'PRO',
        slug: 'pro',
        order: 2,
        price: rub(65000),
        meta: '8 занятий · 24 часа',
        tagline: 'Модели, импланты, эстетика и финальный кейс',
        topics: [
          'Model Creator: модели для печати (removable die, десна, штампики)',
          'Импланты: scanbody, библиотеки, ti-base, винтовой канал',
          'Индивидуальные абатменты и профиль прорезывания',
          'Временный винтовой мост на имплантах',
          'Smile Design по фото и сканам; pre-op, wax-up, matching, виниры',
          'Финальный кейс, контроль качества и CAM-обзор',
        ],
        result:
          'Ученик работает с моделями, имплантами и эстетическим планированием и собирает финальный кейс в портфолио.',
      },
      {
        courseId: course.id,
        name: 'MASTER',
        slug: 'master',
        order: 3,
        price: rub(85000),
        meta: '8 занятий · 24 часа',
        tagline: 'Full-arch, КЛКТ, HIP, сплинты и функциональные протоколы',
        topics: [
          'Multi-unit и планирование тотальной реабилитации',
          'Винтовая full-arch конструкция и армированная балка',
          'Гингивэктомический шаблон и коррекция десневой улыбки',
          'HIP-плоскость и виртуальная гипсовка',
          'Функциональный композитный протокол',
          'Депрограмматор и окклюзионные шины (сплинты)',
        ],
        result:
          'Ученик понимает продвинутые цифровые протоколы и выполняет сложный кейс для портфолио.',
      },
    ],
  });

  await prisma.coursePackage.createMany({
    data: [
      {
        courseId: course.id,
        name: 'Полная программа START + PRO + MASTER',
        slug: 'first-cohort-full',
        meta: '24 занятия · 72 часа · онлайн',
        price: rub(149000),
        oldPrice: rub(205000),
        savings: rub(56000),
        isFeatured: true,
        badge: '★ Первый поток · спец-цена',
        note: 'Специальная цена первого потока — чтобы собрать отзывы, кейсы и портфолио курса.',
        moduleSlugs: ['start', 'pro', 'master'],
        order: 0,
      },
      {
        courseId: course.id,
        name: 'START + PRO',
        slug: 'start-pro',
        description:
          'Полноценный вход в Exocad: от первого заказа до самостоятельного кейса.',
        meta: '16 занятий · 48 часов',
        price: rub(95000),
        oldPrice: rub(120000),
        savings: rub(25000),
        moduleSlugs: ['start', 'pro'],
        order: 1,
      },
      {
        courseId: course.id,
        name: 'PRO + MASTER',
        slug: 'pro-master',
        description:
          'Для тех, кто знает базу и хочет импланты, эстетику, full-arch и функциональные протоколы.',
        meta: '16 занятий · 48 часов',
        price: rub(135000),
        oldPrice: rub(150000),
        savings: rub(15000),
        moduleSlugs: ['pro', 'master'],
        order: 2,
      },
      {
        courseId: course.id,
        name: 'START + PRO + MASTER',
        slug: 'start-pro-master',
        description:
          'Полная авторская программа: от первого заказа до продвинутых протоколов.',
        meta: '24 занятия · 72 часа',
        price: rub(169000),
        oldPrice: rub(205000),
        savings: rub(36000),
        moduleSlugs: ['start', 'pro', 'master'],
        order: 3,
      },
    ],
  });

  await prisma.addOnService.createMany({
    data: [
      {
        courseId: course.id,
        title: 'Пробное занятие (60 минут)',
        price: rub(3000),
        order: 1,
      },
      {
        courseId: course.id,
        title: 'Разбор своего кейса / консультация (60 минут)',
        price: rub(5000),
        order: 2,
      },
      {
        courseId: course.id,
        title: 'Дополнительный индивидуальный час',
        price: rub(4000),
        order: 3,
      },
      {
        courseId: course.id,
        title: 'Индивидуальное занятие (3 часа)',
        price: rub(10000),
        order: 4,
      },
    ],
  });

  console.log(
    `Seeded course "${course.title}" (${course.slug}) with modules, packages and add-ons.`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => void prisma.$disconnect());
