document.addEventListener('DOMContentLoaded', function() {
    const navbar = document.getElementById('navbar');
    const backToTop = document.getElementById('backToTop');
    const priceNums = document.querySelectorAll('.price-num');
    const animatedElements = document.querySelectorAll('.pricing-card, .feature-card, .flow-step, .goal-card, .class-step, .env-card, .location-card');
    
    const isWeChat = /MicroMessenger/.test(navigator.userAgent);
    const isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    if (isWeChat) {
        document.body.classList.add('wechat-browser');
        
        if (typeof WeixinJSBridge !== 'undefined') {
            WeixinJSBridge.invoke('setViewport', {
                width: window.innerWidth,
                height: window.innerHeight,
                initialScale: 1.0,
                minimumScale: 1.0,
                maximumScale: 3.0,
                userScalable: 'yes'
            });
        }
        
        const metaViewport = document.querySelector('meta[name="viewport"]');
        if (metaViewport) {
            metaViewport.content = 'width=device-width, initial-scale=1.0, maximum-scale=3.0, minimum-scale=1.0, user-scalable=yes';
        }
        
        setTimeout(function() {
            document.body.style.webkitTextSizeAdjust = '100%';
            document.body.style.textSizeAdjust = '100%';
        }, 100);
    }
    
    if (isMobile) {
        document.body.style.webkitOverflowScrolling = 'touch';
        
        let touchStartY = 0;
        let touchEndY = 0;
        
        document.addEventListener('touchstart', function(e) {
            touchStartY = e.changedTouches[0].screenY;
        }, { passive: true });
        
        document.addEventListener('touchend', function(e) {
            touchEndY = e.changedTouches[0].screenY;
            handleSwipeNavigation();
        }, { passive: true });
        
        function handleSwipeNavigation() {
            const scrollY = window.scrollY || window.pageYOffset;
            const windowHeight = window.innerHeight;
            const documentHeight = document.documentElement.scrollHeight;
            
            if (scrollY < windowHeight / 2) {
                document.body.style.webkitOverflowScrolling = 'auto';
            }
        }
        
        if ('ontouchstart' in window) {
            const links = document.querySelectorAll('a[href^="#"]');
            links.forEach(function(link) {
                link.addEventListener('touchend', function(e) {
                    const href = this.getAttribute('href');
                    if (href && href !== '#') {
                        setTimeout(function() {
                            window.scrollTo({
                                top: 0,
                                behavior: 'auto'
                            });
                        }, 10);
                    }
                }, { passive: false });
            });
        }
    }
    
    function handleScroll() {
        const scrollY = window.scrollY || window.pageYOffset;
        
        if (scrollY > 100) {
            navbar.classList.add('scrolled');
            backToTop.classList.add('visible');
        } else {
            navbar.classList.remove('scrolled');
            backToTop.classList.remove('visible');
        }
    }
    
    let scrollTimeout;
    if (isMobile || isWeChat) {
        window.addEventListener('scroll', function() {
            if (scrollTimeout) {
                clearTimeout(scrollTimeout);
            }
            scrollTimeout = setTimeout(handleScroll, 10);
        }, { passive: true });
    } else {
        window.addEventListener('scroll', handleScroll, { passive: true });
    }
    
    backToTop.addEventListener('click', function(e) {
        e.preventDefault();
        if (isWeChat || isMobile) {
            window.scrollTo(0, 0);
        } else {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        }
    });
    
    if (isWeChat) {
        backToTop.addEventListener('touchend', function(e) {
            e.preventDefault();
            window.scrollTo(0, 0);
        });
    }
    
    function isInViewport(element, offset = 100) {
        const rect = element.getBoundingClientRect();
        const windowHeight = window.innerHeight || document.documentElement.clientHeight;
        return (
            rect.top <= windowHeight - offset &&
            rect.bottom >= 0
        );
    }
    
    function animateNumber(element, target, duration = 1500) {
        const start = 0;
        const startTime = performance.now();
        
        function updateNumber(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            const easeOutQuad = 1 - (1 - progress) * (1 - progress);
            const current = Math.floor(easeOutQuad * target);
            
            element.textContent = current.toLocaleString();
            
            if (progress < 1) {
                requestAnimationFrame(updateNumber);
            } else {
                element.textContent = target.toLocaleString();
            }
        }
        
        requestAnimationFrame(updateNumber);
    }
    
    function handleIntersection(entries, observer) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                const allElements = Array.from(animatedElements);
                const delay = allElements.indexOf(entry.target) % 4;
                
                setTimeout(function() {
                    entry.target.classList.add('visible');
                    
                    if (entry.target.classList.contains('pricing-card')) {
                        const priceNumsInCard = entry.target.querySelectorAll('.price-num');
                        priceNumsInCard.forEach(function(num, i) {
                            setTimeout(function() {
                                const target = parseInt(num.dataset.target);
                                animateNumber(num, target, 1200);
                            }, i * 150);
                        });
                    }
                }, delay * 100);
                
                observer.unobserve(entry.target);
            }
        });
    }
    
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };
    
    if ('IntersectionObserver' in window) {
        const intersectionObserver = new IntersectionObserver(handleIntersection, observerOptions);
        
        animatedElements.forEach(function(el) {
            intersectionObserver.observe(el);
        });
        
        const flowSteps = document.querySelectorAll('.flow-step');
        const flowObserver = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry, index) {
                if (entry.isIntersecting) {
                    setTimeout(function() {
                        entry.target.classList.add('visible');
                    }, index * 100);
                    flowObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });
        
        flowSteps.forEach(function(step) {
            flowObserver.observe(step);
        });
        
        const classSteps = document.querySelectorAll('.class-step');
        const classObserver = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry, index) {
                if (entry.isIntersecting) {
                    setTimeout(function() {
                        entry.target.classList.add('visible');
                    }, index * 150);
                    classObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });
        
        classSteps.forEach(function(step) {
            classObserver.observe(step);
        });
    } else {
        animatedElements.forEach(function(el) {
            el.classList.add('visible');
        });
        
        priceNums.forEach(function(num) {
            const target = parseInt(num.dataset.target);
            num.textContent = target.toLocaleString();
        });
    }
    
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    anchorLinks.forEach(function(anchor) {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href && href !== '#') {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    const offset = 80;
                    const targetPosition = target.getBoundingClientRect().top + (window.scrollY || window.pageYOffset) - offset;
                    
                    if (isWeChat || isMobile) {
                        window.scrollTo(0, targetPosition);
                    } else {
                        window.scrollTo({
                            top: targetPosition,
                            behavior: 'smooth'
                        });
                    }
                }
            }
        });
    });
    
    if (isWeChat) {
        anchorLinks.forEach(function(anchor) {
            anchor.addEventListener('touchend', function(e) {
                const href = this.getAttribute('href');
                if (href && href !== '#') {
                    const target = document.querySelector(href);
                    if (target) {
                        setTimeout(function() {
                            window.scrollTo(0, 0);
                        }, 50);
                    }
                }
            }, { passive: false });
        });
    }
    
    handleScroll();
    
    window.addEventListener('resize', function() {
        if (isWeChat) {
            setTimeout(function() {
                document.body.style.webkitTextSizeAdjust = '100%';
            }, 100);
        }
    }, { passive: true });
});
