/* =====================================================
   WAIT FOR PAGE
===================================================== */

window.addEventListener("load", () => {

    initPortfolio();

});


function initPortfolio() {

    /* =================================================
       LIBRARY AVAILABILITY FLAGS
       (Previously the whole script — including the
       mobile menu toggle — returned early if ANY of
       these libraries failed to load. That meant a slow
       or blocked CDN request could silently disable the
       menu button. Now only the animation-specific code
       is gated; core UI always runs.)
    ================================================= */

    const hasGSAP = typeof gsap !== "undefined";
    const hasScrollTrigger = hasGSAP && typeof ScrollTrigger !== "undefined";
    const hasThree = typeof THREE !== "undefined";
    const hasLenis = typeof Lenis !== "undefined";

    if (hasGSAP && hasScrollTrigger) {
        gsap.registerPlugin(ScrollTrigger);
    }

    if (!hasGSAP || !hasScrollTrigger || !hasThree) {
        console.warn(
            "One or more animation libraries failed to load. " +
            "Core navigation still works, but some animations will be skipped."
        );
    }


    /* =================================================
       LENIS (smooth scroll)
    ================================================= */

    let lenis = null;

    if (hasLenis) {

        lenis = new Lenis({
            duration: 1.15,
            smoothWheel: true,
            smoothTouch: false,
            wheelMultiplier: 0.9
        });


        if (hasGSAP) {

            lenis.on("scroll", () => {
                if (hasScrollTrigger) ScrollTrigger.update();
            });

            gsap.ticker.add((time) => {
                lenis.raf(time * 1000);
            });

            gsap.ticker.lagSmoothing(0);

        } else {

            function raf(time) {
                lenis.raf(time);
                requestAnimationFrame(raf);
            }
            requestAnimationFrame(raf);

        }

    } else {

        console.warn(
            "Lenis did not load. Using normal scrolling."
        );

    }


    /* =================================================
       DOM
    ================================================= */

    const loader =
        document.getElementById("loader");

    const loaderProgress =
        document.getElementById("loaderProgress");

    const loaderNumber =
        document.getElementById("loaderNumber");


    /* =================================================
       LOADER
       (Animated with GSAP when available, otherwise a
       simple fallback still hides the loader so visitors
       are never stuck behind it.)
    ================================================= */

    if (hasGSAP) {

        const loaderObject = {
            value: 0
        };


        const loaderTimeline = gsap.timeline();


        loaderTimeline.to(
            loaderObject,
            {
                value: 100,

                duration: 1.5,

                ease: "power2.inOut",

                onUpdate: () => {

                    const value =
                        Math.round(
                            loaderObject.value
                        );

                    if (loaderNumber) {
                        loaderNumber.textContent =
                            String(value).padStart(2, "0");
                    }

                    if (loaderProgress) {
                        loaderProgress.style.width =
                            `${value}%`;
                    }

                }
            }
        );


        loaderTimeline.to(
            loader,
            {
                yPercent: -100,

                duration: .9,

                ease: "power4.inOut"
            }
        );


        loaderTimeline.from(
            ".hero .title-line > span",
            {
                yPercent: 120,

                duration: 1,

                stagger: .12,

                ease: "power4.out"
            },
            "-=.35"
        );


        loaderTimeline.from(
            ".hero .reveal",
            {
                y: 30,
                opacity: 0,

                duration: .7,

                stagger: .1,

                ease: "power3.out"
            },
            "-=.6"
        );

    } else if (loader) {

        // Fallback: no GSAP, just fade/slide the loader away with plain CSS.
        loader.style.transition = "transform .6s ease";

        window.setTimeout(() => {
            loader.style.transform = "translateY(-100%)";
        }, 400);

    }


    /* =================================================
       CUSTOM CURSOR
       (Works without GSAP — falls back to plain style
       assignment instead of gsap.set)
    ================================================= */

    const cursorDot =
        document.querySelector(".cursor-dot");

    const cursorCircle =
        document.querySelector(".cursor-circle");


    let mouseX = 0;
    let mouseY = 0;

    let circleX = 0;
    let circleY = 0;


    function setPosition(el, x, y) {
        if (!el) return;
        if (hasGSAP) {
            gsap.set(el, { x, y });
        } else {
            el.style.transform = `translate(${x}px, ${y}px)`;
        }
    }


    window.addEventListener(
        "mousemove",
        (event) => {

            mouseX = event.clientX;
            mouseY = event.clientY;

            setPosition(cursorDot, mouseX, mouseY);

        }
    );


    function cursorAnimation() {

        circleX +=
            (mouseX - circleX) * .12;

        circleY +=
            (mouseY - circleY) * .12;

        setPosition(cursorCircle, circleX, circleY);

        requestAnimationFrame(
            cursorAnimation
        );

    }


    cursorAnimation();


    /* =================================================
       CURSOR HOVER
    ================================================= */

    document
        .querySelectorAll(
            "a, button, .skill-row, .project-screen"
        )
        .forEach((element) => {

            element.addEventListener(
                "mouseenter",
                () => {

                    document.body.classList.add(
                        "cursor-hover"
                    );

                }
            );


            element.addEventListener(
                "mouseleave",
                () => {

                    document.body.classList.remove(
                        "cursor-hover"
                    );

                }
            );

        });


    /* =================================================
       MOBILE MENU
       (Pure DOM/CSS toggle — no dependency on any
       external library, so it always works.)
    ================================================= */

    const menuToggle =
        document.getElementById("menuToggle");

    const mobileMenu =
        document.getElementById("mobileMenu");


    if (menuToggle && mobileMenu) {

        menuToggle.addEventListener(
            "click",
            () => {

                const isOpen =
                    menuToggle.classList.toggle(
                        "active"
                    );


                mobileMenu.classList.toggle(
                    "active",
                    isOpen
                );


                document.body.classList.toggle(
                    "menu-open",
                    isOpen
                );


                menuToggle.setAttribute(
                    "aria-expanded",
                    String(isOpen)
                );

            }
        );

    }


    /* =================================================
       NAVIGATION (anchor links, smooth scroll)
    ================================================= */

    document
        .querySelectorAll(
            'a[href^="#"]'
        )
        .forEach((link) => {

            link.addEventListener(
                "click",
                (event) => {

                    const targetID =
                        link.getAttribute("href");


                    if (
                        !targetID ||
                        targetID === "#"
                    ) {
                        return;
                    }


                    const target =
                        document.querySelector(
                            targetID
                        );


                    if (!target) {
                        return;
                    }


                    event.preventDefault();


                    if (
                        mobileMenu &&
                        mobileMenu.classList.contains(
                            "active"
                        )
                    ) {

                        menuToggle.classList.remove(
                            "active"
                        );

                        mobileMenu.classList.remove(
                            "active"
                        );

                        document.body.classList.remove(
                            "menu-open"
                        );

                        menuToggle.setAttribute(
                            "aria-expanded",
                            "false"
                        );

                    }


                    if (lenis) {

                        lenis.scrollTo(
                            target,
                            {
                                offset: -20,
                                duration: 1.3
                            }
                        );

                    } else {

                        target.scrollIntoView({
                            behavior: "smooth"
                        });

                    }

                }
            );

        });


    /* =================================================
       MAGNETIC BUTTONS
       (Nice-to-have hover effect; only runs with GSAP.
       Buttons remain fully clickable without it.)
    ================================================= */

    const magneticButtons =
        document.querySelectorAll(
            ".magnetic"
        );


    if (hasGSAP) {

        magneticButtons.forEach((button) => {

            button.addEventListener(
                "mousemove",
                (event) => {

                    if (
                        window.innerWidth < 800
                    ) {
                        return;
                    }


                    const rect =
                        button.getBoundingClientRect();


                    const x =
                        event.clientX -
                        rect.left -
                        rect.width / 2;


                    const y =
                        event.clientY -
                        rect.top -
                        rect.height / 2;


                    gsap.to(
                        button,
                        {
                            x: x * .2,
                            y: y * .2,
                            duration: .3
                        }
                    );

                }
            );


            button.addEventListener(
                "mouseleave",
                () => {

                    gsap.to(
                        button,
                        {
                            x: 0,
                            y: 0,
                            duration: .5,
                            ease: "elastic.out(1, .4)"
                        }
                    );

                }
            );

        });

    }


    /* =================================================
       SCROLLTRIGGER-DEPENDENT ANIMATIONS
       Everything below this point needs GSAP +
       ScrollTrigger. It's fully skipped (not just
       silently broken) if either failed to load.
    ================================================= */

    if (hasGSAP && hasScrollTrigger) {

        const portrait =
            document.querySelector(
                ".hero-portrait"
            );

        const profileImage =
            document.getElementById(
                "profileImage"
            );


        if (portrait) {

            gsap.to(
                portrait,
                {
                    y: -90,
                    rotation: 3,

                    scrollTrigger: {

                        trigger: ".hero",

                        start: "top top",

                        end: "bottom top",

                        scrub: 1.5

                    }
                }
            );

        }


        if (profileImage) {

            gsap.to(
                profileImage,
                {
                    scale: 1.14,

                    scrollTrigger: {

                        trigger: ".hero",

                        start: "top top",

                        end: "bottom top",

                        scrub: 1.5

                    }
                }
            );

        }


        /* =============================================
           HERO COPY PARALLAX
        ============================================= */

        gsap.to(
            ".hero-copy",
            {
                y: -100,
                opacity: .25,

                scrollTrigger: {

                    trigger: ".hero",

                    start: "top top",

                    end: "bottom top",

                    scrub: true

                }
            }
        );


        /* =============================================
           PORTRAIT GLOWS
        ============================================= */

        gsap.to(
            ".glow-one",
            {
                x: -80,
                y: 80,
                scale: 1.3,

                scrollTrigger: {

                    trigger: ".hero",

                    start: "top top",

                    end: "bottom top",

                    scrub: 2

                }
            }
        );


        gsap.to(
            ".glow-two",
            {
                x: 70,
                y: -60,
                scale: 1.4,

                scrollTrigger: {

                    trigger: ".hero",

                    start: "top top",

                    end: "bottom top",

                    scrub: 2

                }
            }
        );


        /* =============================================
           RINGS
        ============================================= */

        gsap.to(
            ".ring-one",
            {
                rotation: 120,

                scrollTrigger: {

                    trigger: ".hero",

                    start: "top top",

                    end: "bottom top",

                    scrub: 2

                }
            }
        );


        gsap.to(
            ".ring-two",
            {
                rotation: -130,

                scrollTrigger: {

                    trigger: ".hero",

                    start: "top top",

                    end: "bottom top",

                    scrub: 2

                }
            }
        );


        /* =============================================
           SECTION HEADINGS
        ============================================= */

        gsap.utils
            .toArray(".section-heading")
            .forEach((heading) => {

                gsap.from(
                    heading,
                    {
                        y: 80,
                        opacity: 0,

                        scrollTrigger: {

                            trigger: heading,

                            start: "top 85%",

                            end: "top 55%",

                            scrub: 1

                        }
                    }
                );

            });


        /* =============================================
           ABOUT IMAGE
        ============================================= */

        gsap.from(
            ".about-card",
            {
                y: 120,
                rotation: -5,

                scrollTrigger: {

                    trigger: ".about-section",

                    start: "top 80%",

                    end: "top 30%",

                    scrub: 1.2

                }
            }
        );


        gsap.to(
            ".about-card img",
            {
                scale: 1.15,

                scrollTrigger: {

                    trigger: ".about-section",

                    start: "top bottom",

                    end: "bottom top",

                    scrub: 1.5

                }
            }
        );


        /* =============================================
           ABOUT TEXT
        ============================================= */

        gsap.from(
            ".about-content",
            {
                x: 100,
                opacity: 0,

                scrollTrigger: {

                    trigger: ".about-grid",

                    start: "top 75%",

                    end: "top 40%",

                    scrub: 1

                }
            }
        );


        /* =============================================
           SKILLS
        ============================================= */

        gsap.utils
            .toArray(".skill-row")
            .forEach((row, index) => {

                gsap.from(
                    row,
                    {
                        x:
                            index % 2 === 0
                                ? -100
                                : 100,

                        opacity: 0,

                        scrollTrigger: {

                            trigger: row,

                            start: "top 90%",

                            end: "top 65%",

                            scrub: 1

                        }
                    }
                );

            });


        /* =============================================
           PROJECTS
        ============================================= */

        gsap.utils
            .toArray(".project")
            .forEach((project) => {

                const screen =
                    project.querySelector(
                        ".project-screen"
                    );

                const info =
                    project.querySelector(
                        ".project-info"
                    );


                gsap.from(
                    screen,
                    {
                        scale: .78,
                        rotation: -4,

                        scrollTrigger: {

                            trigger: project,

                            start: "top 85%",

                            end: "top 30%",

                            scrub: 1.2

                        }
                    }
                );


                gsap.from(
                    info,
                    {
                        x: 100,
                        opacity: 0,

                        scrollTrigger: {

                            trigger: project,

                            start: "top 80%",

                            end: "top 40%",

                            scrub: 1

                        }
                    }
                );

            });


        /* =============================================
           PROJECT INTERNAL MOVEMENT
        ============================================= */

        gsap.to(
            ".browser-window",
            {
                y: -70,
                rotation: 4,

                scrollTrigger: {

                    trigger: ".project-one",

                    start: "top bottom",

                    end: "bottom top",

                    scrub: true

                }
            }
        );


        gsap.to(
            ".store-card",
            {
                y: -70,
                rotation: -5,

                scrollTrigger: {

                    trigger: ".project-two",

                    start: "top bottom",

                    end: "bottom top",

                    scrub: true

                }
            }
        );


        gsap.to(
            ".dashboard",
            {
                y: -70,
                rotationY: 8,

                scrollTrigger: {

                    trigger: ".project-three",

                    start: "top bottom",

                    end: "bottom top",

                    scrub: true

                }
            }
        );


        /* =============================================
           CONTACT
        ============================================= */

        gsap.from(
            ".contact-content",
            {
                y: 120,
                opacity: 0,

                scrollTrigger: {

                    trigger: ".contact-section",

                    start: "top 80%",

                    end: "top 35%",

                    scrub: 1

                }
            }
        );

    }


    /* =================================================
       THREE.JS
       (Fully optional decorative background — skipped
       entirely if the library failed to load.)
    ================================================= */

    let animationFrame = null;

    if (hasThree) {

        const canvas =
            document.getElementById(
                "threeCanvas"
            );


        const scene =
            new THREE.Scene();


        const camera =
            new THREE.PerspectiveCamera(
                45,
                window.innerWidth /
                    window.innerHeight,
                .1,
                100
            );


        camera.position.z = 7;


        const renderer =
            new THREE.WebGLRenderer({
                canvas: canvas,
                alpha: true,
                antialias: true,
                powerPreference: "high-performance"
            });


        renderer.setPixelRatio(
            Math.min(
                window.devicePixelRatio,
                1.8
            )
        );


        renderer.setSize(
            window.innerWidth,
            window.innerHeight
        );


        /* =============================================
           3D MAIN OBJECT
        ============================================= */

        const geometry =
            new THREE.IcosahedronGeometry(
                2.1,
                2
            );


        const material =
            new THREE.MeshStandardMaterial({

                color: 0xff174f,

                roughness: .28,

                metalness: .75,

                wireframe: true

            });


        const mainObject =
            new THREE.Mesh(
                geometry,
                material
            );


        mainObject.position.set(
            2.5,
            .4,
            -1
        );


        scene.add(mainObject);


        /* =============================================
           INNER OBJECT
        ============================================= */

        const innerGeometry =
            new THREE.IcosahedronGeometry(
                1.25,
                1
            );


        const innerMaterial =
            new THREE.MeshBasicMaterial({

                color: 0xff174f,

                wireframe: true,

                transparent: true,

                opacity: .25

            });


        const innerObject =
            new THREE.Mesh(
                innerGeometry,
                innerMaterial
            );


        innerObject.position.copy(
            mainObject.position
        );


        scene.add(innerObject);


        /* =============================================
           LIGHTS
        ============================================= */

        const redLight =
            new THREE.PointLight(
                0xff174f,
                30,
                20
            );


        redLight.position.set(
            4,
            3,
            5
        );


        scene.add(redLight);


        const whiteLight =
            new THREE.PointLight(
                0xffffff,
                8,
                20
            );


        whiteLight.position.set(
            -4,
            2,
            4
        );


        scene.add(whiteLight);


        /* =============================================
           PARTICLES
        ============================================= */

        const particleCount =
            window.innerWidth < 600
                ? 500
                : 1000;


        const particleGeometry =
            new THREE.BufferGeometry();


        const positions =
            new Float32Array(
                particleCount * 3
            );


        for (
            let i = 0;
            i < particleCount;
            i++
        ) {

            positions[i * 3] =
                (Math.random() - .5) * 20;

            positions[i * 3 + 1] =
                (Math.random() - .5) * 20;

            positions[i * 3 + 2] =
                (Math.random() - .5) * 20;

        }


        particleGeometry.setAttribute(
            "position",
            new THREE.BufferAttribute(
                positions,
                3
            )
        );


        const particleMaterial =
            new THREE.PointsMaterial({

                color: 0xff174f,

                size:
                    window.innerWidth < 600
                        ? .035
                        : .025,

                transparent: true,

                opacity: .55

            });


        const particles =
            new THREE.Points(
                particleGeometry,
                particleMaterial
            );


        scene.add(particles);


        /* =============================================
           MOUSE
        ============================================= */

        let mouse = {
            x: 0,
            y: 0
        };


        window.addEventListener(
            "mousemove",
            (event) => {

                mouse.x =
                    event.clientX /
                    window.innerWidth *
                    2 - 1;


                mouse.y =
                    -(event.clientY /
                        window.innerHeight) *
                    2 + 1;

            }
        );


        /* =============================================
           THREE SCROLL ANIMATION
           (Requires ScrollTrigger too.)
        ============================================= */

        if (hasScrollTrigger) {

            gsap.to(
                mainObject.rotation,
                {
                    x: Math.PI * 4,
                    y: Math.PI * 6,

                    scrollTrigger: {

                        trigger: "body",

                        start: "top top",

                        end: "bottom bottom",

                        scrub: 2

                    }
                }
            );


            gsap.to(
                innerObject.rotation,
                {
                    x: -Math.PI * 5,
                    y: Math.PI * 5,

                    scrollTrigger: {

                        trigger: "body",

                        start: "top top",

                        end: "bottom bottom",

                        scrub: 3

                    }
                }
            );


            gsap.to(
                mainObject.position,
                {
                    x: -2,
                    y: -2,

                    scrollTrigger: {

                        trigger: ".about-section",

                        start: "top bottom",

                        end: "bottom top",

                        scrub: 2

                    }
                }
            );


            gsap.to(
                mainObject.scale,
                {
                    x: .55,
                    y: .55,
                    z: .55,

                    scrollTrigger: {

                        trigger: ".skills-section",

                        start: "top bottom",

                        end: "bottom top",

                        scrub: 2

                    }
                }
            );

        }


        /* =============================================
           THREE ANIMATION LOOP
        ============================================= */

        function animate() {

            animationFrame =
                requestAnimationFrame(
                    animate
                );


            mainObject.rotation.x += .0012;

            mainObject.rotation.y += .0018;


            innerObject.rotation.x -= .0008;

            innerObject.rotation.y -= .001;


            particles.rotation.y += .00012;


            /* Mouse influence */

            mainObject.rotation.x +=
                mouse.y * .0004;


            mainObject.rotation.y +=
                mouse.x * .0004;


            renderer.render(
                scene,
                camera
            );

        }


        animate();


        /* =============================================
           RESPONSIVE THREE
        ============================================= */

        function resizeThree() {

            const width =
                window.innerWidth;

            const height =
                window.innerHeight;


            camera.aspect =
                width / height;


            camera.updateProjectionMatrix();


            renderer.setSize(
                width,
                height
            );


            renderer.setPixelRatio(
                Math.min(
                    window.devicePixelRatio,
                    width < 600
                        ? 1.3
                        : 1.8
                )
            );


            if (width < 600) {

                mainObject.position.x = 1.5;

                mainObject.position.y = .3;

                mainObject.scale.set(
                    .65,
                    .65,
                    .65
                );

                camera.position.z = 8;

            } else if (width < 900) {

                mainObject.position.x = 2;

                mainObject.position.y = .5;

                mainObject.scale.set(
                    .8,
                    .8,
                    .8
                );

                camera.position.z = 7.5;

            } else {

                camera.position.z = 7;

            }


            if (hasScrollTrigger) {
                ScrollTrigger.refresh();
            }

        }


        window.addEventListener(
            "resize",
            resizeThree
        );


        resizeThree();


        /* =============================================
           CLEANUP ON PAGE HIDE
        ============================================= */

        document.addEventListener(
            "visibilitychange",
            () => {

                if (
                    document.hidden &&
                    animationFrame
                ) {

                    cancelAnimationFrame(
                        animationFrame
                    );

                } else {

                    animate();

                }

            }
        );

    }


    /* =================================================
       REFRESH SCROLLTRIGGER AFTER IMAGES LOAD
    ================================================= */

    if (hasScrollTrigger) {

        window.setTimeout(
            () => {

                ScrollTrigger.refresh();

            },
            1000
        );

    }

}