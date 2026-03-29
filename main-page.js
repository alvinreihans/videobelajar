const courses = [
  {
    id: 1,
    title: 'Advanced Excel for Business',
    description:
      'Pelajari teknik Excel tingkat lanjut untuk analisis data bisnis...',
    instructor: 'Rina Saputra',
    instructorTitle: 'Finance Analyst di Astra',
    rating: 4.3,
    students: '2.3k',
    price: 'Rp 180K',
    originalPrice: 'Rp 300K',
    isPromo: true,
    category: 'bisnis',
    image:
      'https://images.pexels.com/photos/669615/pexels-photo-669615.jpeg?auto=compress&cs=tinysrgb&w=400',
    avatar: 'public/avatar1.svg',
  },
  {
    id: 2,
    title: 'Social Media Ads Mastery',
    description:
      'Optimalkan iklan di Facebook & Instagram untuk meningkatkan penjualan...',
    instructor: 'Kevin Tan',
    instructorTitle: 'Digital Marketer di Shopee',
    rating: 3.8,
    students: '1.1k',
    price: 'Rp 320K',
    originalPrice: null,
    isPromo: false,
    category: 'pemasaran',
    image:
      'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=400',
    avatar: 'public/avatar2.svg',
  },
  {
    id: 3,
    title: 'Figma UI Design Bootcamp',
    description:
      'Belajar desain UI modern menggunakan Figma dari nol hingga mahir...',
    instructor: 'Dewi Lestari',
    instructorTitle: 'UI Designer di Gojek',
    rating: 4.7,
    students: '5.6k',
    price: 'Rp 350K',
    originalPrice: 'Rp 500K',
    isPromo: true,
    category: 'desain',
    image:
      'https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg?auto=compress&cs=tinysrgb&w=400',
    avatar: 'public/avatar3.svg',
  },
  {
    id: 4,
    title: 'Public Speaking Confidence',
    description:
      'Bangun kepercayaan diri berbicara di depan umum dengan teknik praktis...',
    instructor: 'Andi Pratama',
    instructorTitle: 'Communication Coach',
    rating: 4.5,
    students: '3.2k',
    price: 'Rp 200K',
    originalPrice: null,
    isPromo: false,
    category: 'pengembangan-diri',
    image:
      'https://images.pexels.com/photos/3771089/pexels-photo-3771089.jpeg?auto=compress&cs=tinysrgb&w=400',
    avatar: 'public/avatar4.svg',
  },
  {
    id: 5,
    title: 'Data Visualization with Tableau',
    description:
      'Visualisasikan data dengan Tableau untuk insight yang lebih jelas...',
    instructor: 'Budi Hartono',
    instructorTitle: 'Data Scientist di Tokopedia',
    rating: 4.8,
    students: '4.4k',
    price: 'Rp 370K',
    originalPrice: 'Rp 550K',
    isPromo: true,
    category: 'bisnis',
    image:
      'https://images.pexels.com/photos/3183150/pexels-photo-3183150.jpeg?auto=compress&cs=tinysrgb&w=400',
    avatar: 'public/avatar5.svg',
  },
  {
    id: 6,
    title: 'SEO & Content Strategy',
    description:
      'Tingkatkan traffic website dengan strategi SEO yang efektif...',
    instructor: 'Nadia Putri',
    instructorTitle: 'SEO Specialist di Traveloka',
    rating: 4.2,
    students: '2.7k',
    price: 'Rp 290K',
    originalPrice: null,
    isPromo: false,
    category: 'pemasaran',
    image:
      'https://images.pexels.com/photos/270348/pexels-photo-270348.jpeg?auto=compress&cs=tinysrgb&w=400',
    avatar: 'public/avatar6.svg',
  },
  {
    id: 7,
    title: 'Illustration for Beginners',
    description: 'Mulai belajar ilustrasi digital dengan tools populer...',
    instructor: 'Siti Rahma',
    instructorTitle: 'Illustrator Freelance',
    rating: 4.1,
    students: '1.9k',
    price: 'Rp 210K',
    originalPrice: 'Rp 350K',
    isPromo: true,
    category: 'desain',
    image:
      'https://images.pexels.com/photos/3184644/pexels-photo-3184644.jpeg?auto=compress&cs=tinysrgb&w=400',
    avatar: 'public/avatar7.svg',
  },
  {
    id: 8,
    title: 'Time Management Mastery',
    description:
      'Kelola waktu dengan lebih efektif untuk meningkatkan produktivitas...',
    instructor: 'Yoga Prakoso',
    instructorTitle: 'Productivity Expert',
    rating: 4.6,
    students: '3.8k',
    price: 'Rp 230K',
    originalPrice: null,
    isPromo: false,
    category: 'pengembangan-diri',
    image:
      'https://images.pexels.com/photos/3184325/pexels-photo-3184325.jpeg?auto=compress&cs=tinysrgb&w=400',
    avatar: 'public/avatar8.svg',
  },
];

const state = {
  currentCategory: 'all',
  isLoggedIn: sessionStorage.getItem('isLoggedIn') === 'true',
};

document.addEventListener('DOMContentLoaded', () => {
  const mobileMenuToggle = document.getElementById('mobileMenuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const loggedInMenu = document.getElementById('loggedInMenu');
  const loggedOutMenu = document.getElementById('loggedOutMenu');
  const mobileLoggedIn = document.getElementById('mobileLoggedIn');
  const mobileLoggedOut = document.getElementById('mobileLoggedOut');
  const categoryTabs = document.querySelectorAll('.category-tab');
  const coursesGrid = document.getElementById('coursesGrid');
  const newsletterForm = document.getElementById('newsletterForm');

  if (mobileMenuToggle && mobileMenu) {
    mobileMenuToggle.addEventListener('click', (event) => {
      event.stopPropagation();
      const isHidden = mobileMenu.classList.toggle('hidden');
      mobileMenuToggle.setAttribute('aria-expanded', String(!isHidden));
    });

    document.addEventListener('click', (event) => {
      if (
        !mobileMenu.contains(event.target) &&
        !mobileMenuToggle.contains(event.target)
      ) {
        mobileMenu.classList.add('hidden');
        mobileMenuToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  syncAuthMenus({
    loggedInMenu,
    loggedOutMenu,
    mobileLoggedIn,
    mobileLoggedOut,
  });

  categoryTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      categoryTabs.forEach((item) => item.classList.remove('active'));
      tab.classList.add('active');

      state.currentCategory = tab.dataset.category || 'all';
      renderCourses(getFilteredCourses(state.currentCategory), coursesGrid);
    });
  });

  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const emailInput = document.getElementById('newsletterEmail');
      const email = emailInput?.value.trim();

      if (!email) return;

      alert('Terima kasih! Email Anda telah terdaftar untuk newsletter.');
      newsletterForm.reset();
    });
  }

  if (coursesGrid) {
    coursesGrid.addEventListener('click', (event) => {
      const card = event.target.closest('[data-course-id]');
      if (!card) return;

      const courseId = Number(card.dataset.courseId);
      handleCourseClick(courseId);
    });

    renderCourses(getFilteredCourses(state.currentCategory), coursesGrid);
  }
});

function syncAuthMenus({
  loggedInMenu,
  loggedOutMenu,
  mobileLoggedIn,
  mobileLoggedOut,
}) {
  if (state.isLoggedIn) {
    loggedInMenu?.classList.remove('hidden');
    mobileLoggedIn?.classList.remove('hidden');
    loggedOutMenu?.classList.add('hidden');
    mobileLoggedOut?.classList.add('hidden');
    return;
  }

  loggedInMenu?.classList.add('hidden');
  mobileLoggedIn?.classList.add('hidden');
  loggedOutMenu?.classList.remove('hidden');
  mobileLoggedOut?.classList.remove('hidden');
}

function getFilteredCourses(category) {
  if (category === 'all') {
    return [...courses];
  }

  return courses.filter((course) => course.category === category);
}

function renderCourses(coursesToRender, container) {
  const sortedCourses = [...coursesToRender].sort(
    (a, b) => Number(b.isPromo) - Number(a.isPromo),
  );

  if (!container) return;

  if (sortedCourses.length === 0) {
    container.innerHTML =
      '<div class="col-span-full text-center py-10 text-gray-500">Tidak ada kursus ditemukan.</div>';
    return;
  }

  container.innerHTML = sortedCourses.map(createCourseCard).join('');
}

function createCourseCard(course) {
  return `
    <article
      class="course-card flex flex-row md:flex-col bg-white border-2 border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-all cursor-pointer group relative"
      data-course-id="${course.id}"
      role="button"
      tabindex="0"
      aria-label="Lihat detail kursus ${course.title}">

      ${
        course.isPromo
          ? `
        <div class="absolute top-2 left-2 z-20 bg-orange-500 text-white text-[10px] font-bold px-2 py-1 rounded shadow-sm">
          PROMO SPESIAL
        </div>
      `
          : ''
      }

      <div class="w-32 md:w-full md:h-48 flex-shrink-0 overflow-hidden">
        <img
          src="${course.image}"
          alt="${course.title}"
          class="w-full h-full object-cover transition-transform group-hover:scale-105" />
      </div>

      <div class="flex-1 p-3 md:p-5 flex flex-col justify-between">
        <div>
          <h3 class="text-sm md:text-lg font-bold text-gray-900 line-clamp-2 mb-1">
            ${course.title}
          </h3>
          <p class="hidden md:block text-xs text-gray-500 line-clamp-2 mb-4">
            ${course.description}
          </p>

          <div class="flex items-center gap-2 mb-3">
            <div class="w-6 h-6 md:w-8 md:h-8 rounded-full overflow-hidden flex-shrink-0">
              <img 
                src="${course.avatar}" 
                class="w-full h-full object-cover"
              />
            </div>
            <div class="flex flex-col min-w-0">
              <span class="text-[10px] md:text-sm font-semibold text-gray-800">
                ${escapeHtml(course.instructor)}
              </span>
              <span class="text-[9px] md:text-xs text-gray-500 leading-tight truncate">
                ${escapeHtml(course.instructorTitle)}
              </span>
            </div>
          </div>
        </div>

        <div class="flex flex-row justify-between items-end mt-auto border-t border-gray-50 pt-2">
          <div class="flex flex-col">
            ${course.isPromo && course.originalPrice ? `<span class="text-[10px] text-red-500 line-through font-medium">${course.originalPrice}</span>` : ''}
            <div class="text-green-600 font-bold text-sm md:text-xl leading-tight">
              ${course.price}
            </div>
          </div>

          <div class="flex items-center gap-1">
            <div class="flex text-[10px] md:text-xs text-gray-400">
              ${renderStars(course.rating)}
            </div>
            <span class="text-[10px] md:text-xs text-gray-400">(${course.students})</span>
          </div>
        </div>
      </div>
    </article>
  `;
}

function renderStars(rating) {
  const starCount = Math.floor(rating);
  return '⭐'.repeat(starCount) + ` ${rating}`;
}

function handleCourseClick(courseId) {
  const course = courses.find((item) => item.id === courseId);
  if (!course) return;

  alert(
    `Anda memilih kursus: ${course.title}\n\nHarga: ${course.price}\nInstruktor: ${course.instructor}`,
  );
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
