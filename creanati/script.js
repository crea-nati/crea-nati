// ============================================================
// Le script.js est chargé dans le <head>/haut du <body>,
// donc TOUT doit attendre que le DOM soit prêt (DOMContentLoaded)
// pour pouvoir trouver les éléments .gallery-item, .section, etc.
// ============================================================
document.addEventListener('DOMContentLoaded', function() {

    // ----------------------------------------------------------
    // 0a. Gestion dynamique de la hauteur de la navbar
    // ----------------------------------------------------------
    const navbar = document.querySelector('.navbar');

    function updateNavbarHeight() {
        if (navbar) {
            const navHeight = navbar.offsetHeight;
            document.documentElement.style.setProperty('--nav-height', navHeight + 'px');
        }
    }

    // Mettre à jour au chargement et au redimensionnement
    updateNavbarHeight();
    window.addEventListener('resize', updateNavbarHeight);

    // Observer les changements de taille de la navbar (si le contenu change)
    if (navbar) {
        const resizeObserver = new ResizeObserver(updateNavbarHeight);
        resizeObserver.observe(navbar);
    }

    // ----------------------------------------------------------
    // 0b. Insertion de <br> dans les liens de menu contenant "/"
    // ----------------------------------------------------------
    document.querySelectorAll('.nav-link').forEach(link => {
        if (link.textContent.includes('/')) {
            link.innerHTML = link.textContent.replace('/', '<br>');
        }
    });

    // ----------------------------------------------------------
    // 0. Chargement dynamique des galeries depuis manifest.json
    // ----------------------------------------------------------
    function populateGalleries(manifest) {
        for (const [sectionId, sectionData] of Object.entries(manifest)) {
            const galleryContainer = document.querySelector(`.gallery[data-section="${sectionId}"]`);
            if (!galleryContainer) continue;

            if (sectionData.images.length === 0) {
                // Pas d'images : afficher un message "Bientôt disponible"
                const emptyMsg = document.createElement('p');
                emptyMsg.innerHTML = '<em>Bientôt disponible...</em>';
                galleryContainer.parentNode.insertBefore(emptyMsg, galleryContainer);
                galleryContainer.style.display = 'none';
                continue;
            }

            sectionData.images.forEach(imageData => {
                const item = document.createElement('div');
                item.className = 'gallery-item';
                item.setAttribute('data-description', imageData.description);
                item.setAttribute('tabindex', '0');

                const wrapper = document.createElement('div');
                wrapper.className = 'image-wrapper';

                const img = document.createElement('img');
                img.src = imageData.src;
                img.alt = imageData.alt || '';
                img.loading = 'lazy';

                wrapper.appendChild(img);
                item.appendChild(wrapper);
                galleryContainer.appendChild(item);
            });
        }
    }

    // Charger les galeries depuis manifest.json
    fetch('manifest.json')
        .then(response => response.json())
        .then(manifest => {
            populateGalleries(manifest);
            initModal();
        })
        .catch(err => console.error('Erreur de chargement du manifeste :', err));

    // ----------------------------------------------------------
    // 1. Smooth scrolling pour les liens du menu
    // ----------------------------------------------------------
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
                e.preventDefault();

            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                // Utiliser la hauteur dynamique de la navbar
                const navHeight = navbar ? navbar.offsetHeight : 70;
                window.scrollTo({
                    top: targetElement.offsetTop - navHeight,
                    behavior: 'smooth'
                });
                }
        });
    });

    // ----------------------------------------------------------
    // 2. Scroll-spy : met en surbrillance le lien actif
    // ----------------------------------------------------------
    window.addEventListener('scroll', function() {
        const sections = document.querySelectorAll('.section');
        const navLinks = document.querySelectorAll('.nav-link');
        const navHeight = navbar ? navbar.offsetHeight : 70;

        let current = '';

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            if (pageYOffset >= (sectionTop - navHeight - 30)) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').substring(1) === current) {
                link.classList.add('active');
            }
        });
    });

    // ----------------------------------------------------------
    // 3. Décorations de branches sur chaque section
    // ----------------------------------------------------------
    const sections = document.querySelectorAll('.section');
    sections.forEach((section, index) => {
        if (index % 2 === 0) {
            section.style.backgroundColor = 'var(--beige-clair)';
        } else {
            section.style.backgroundColor = 'var(--beige)';
        }

        const branchTopLeft = document.createElement('div');
        branchTopLeft.className = 'branch-decoration branch-top-left';

        const branchTopRight = document.createElement('div');
        branchTopRight.className = 'branch-decoration branch-top-right';

        const branchBottomLeft = document.createElement('div');
        branchBottomLeft.className = 'branch-decoration branch-bottom-left';

        const branchBottomRight = document.createElement('div');
        branchBottomRight.className = 'branch-decoration branch-bottom-right';

        section.appendChild(branchTopLeft);
        section.appendChild(branchTopRight);
        section.appendChild(branchBottomLeft);
        section.appendChild(branchBottomRight);
    });

    // ----------------------------------------------------------
    // 4. Modal overlay : affichage en grand au clic sur les images
    // ----------------------------------------------------------
    function initModal() {
        const modalOverlay = document.getElementById('modalOverlay');
        const overlayBlur = document.getElementById('overlayBlur');
        const modalImage = document.getElementById('modalImage');
        const modalDescription = document.getElementById('modalDescription');
        const modalContent = document.getElementById('modalContent');

    let isModalOpen = false;

        function openModal(imgSrc, imgAlt, description) {
            modalImage.src = imgSrc;
            modalImage.alt = imgAlt || '';
            modalDescription.textContent = description || '';
            overlayBlur.classList.add('active');
            modalOverlay.classList.add('active');
            isModalOpen = true;
    }

        function closeModal() {
            overlayBlur.classList.remove('active');
            modalOverlay.classList.remove('active');
            isModalOpen = false;
        }

        // Délégation d'événement : fonctionne même pour les éléments ajoutés dynamiquement
        document.addEventListener('click', function(e) {
            const galleryItem = e.target.closest('.gallery-item[data-description]');
                        if (galleryItem) {
                e.stopPropagation();
                e.preventDefault();
                if (isModalOpen) {
                closeModal();
                    return;
            }

                const img = galleryItem.querySelector('img');
                const description = galleryItem.getAttribute('data-description');
                const imgSrc = img ? img.src : '';
                const imgAlt = img ? img.alt : '';

                openModal(imgSrc, imgAlt, description);
    }
        });

        // Accessibilité : clavier (Entrée / Espace)
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                const galleryItem = document.activeElement;
                if (galleryItem && galleryItem.classList.contains('gallery-item')) {
                    e.preventDefault();
                    const img = galleryItem.querySelector('img');
                    const description = galleryItem.getAttribute('data-description');
                    openModal(img ? img.src : '', img ? img.alt : '', description);
                }
            }
        });

        // Clic sur le fond flou ou n'importe où quand modal ouvert => ferme
        overlayBlur.addEventListener('click', closeModal);
        modalOverlay.addEventListener('click', function(e) {
            if (e.target === modalOverlay || e.target === overlayBlur) {
                closeModal();
            }
        });

        // Clic sur le contenu du modal => ferme aussi (re-clic)
        modalContent.addEventListener('click', function(e) {
            e.stopPropagation();
            closeModal();
    });

        // Échap pour fermer
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && isModalOpen) {
                closeModal();
            }
        });
    }

});