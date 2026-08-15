(function() {
            'use strict';

            const toast = document.getElementById('toast');
            let toastTimer = null;

            const statMap = {
                projects: {
                    el: document.getElementById('projects-count'),
                    value: 24,
                    label: 'Projects'
                },
                followers: {
                    el: document.getElementById('followers-count'),
                    value: 1200,
                    label: 'Followers',
                    isFormatted: true
                },
                likes: {
                    el: document.getElementById('likes-count'),
                    value: 3800,
                    label: 'Likes',
                    isFormatted: true
                }
            };

            function formatStat(num) {
                if (num >= 1000) {
                    return (num / 1000).toFixed(1) + 'k';
                }
                return String(num);
            }

            function updateStatDisplay(key) {
                const stat = statMap[key];
                if (!stat) return;
                const raw = stat.value;
                if (stat.isFormatted) {
                    stat.el.textContent = formatStat(raw);
                } else {
                    stat.el.textContent = String(raw);
                }
            }

            function showToast(msg) {
                toast.textContent = msg;
                toast.classList.add('show');
                clearTimeout(toastTimer);
                toastTimer = setTimeout(() => {
                    toast.classList.remove('show');
                }, 1800);
            }

            function incrementStat(key) {
                const stat = statMap[key];
                if (!stat) return;

                let increment = 1;
                if (key === 'followers') increment = 5;
                else if (key === 'likes') increment = 8;
                else if (key === 'projects') increment = 1;

                stat.value += increment;
                updateStatDisplay(key);

                const label = stat.label;
                showToast(`+${increment} ${label} 🚀`);
            }

            // Stat buttons
            document.querySelectorAll('.stat-item').forEach(btn => {
                btn.addEventListener('click', function(e) {
                    e.stopPropagation();
                    const statKey = this.dataset.stat;
                    if (statKey && statMap[statKey]) {
                        incrementStat(statKey);
                    }
                });
            });

            // Instagram link - show toast (since it's not a real link)
            document.getElementById('instagram-link').addEventListener('click', function(e) {
                e.preventDefault();
                showToast('📸 Instagram profile coming soon');
            });

            // Avatar click
            const avatar = document.querySelector('.avatar');
            if (avatar) {
                avatar.addEventListener('click', function() {
                    showToast('👋 Hey, nice to meet you!');
                });
            }

            // Double-click name to reset stats
            const nameEl = document.querySelector('.name');
            if (nameEl) {
                nameEl.addEventListener('dblclick', function() {
                    statMap.projects.value = 24;
                    statMap.followers.value = 1200;
                    statMap.likes.value = 3800;
                    updateStatDisplay('projects');
                    updateStatDisplay('followers');
                    updateStatDisplay('likes');
                    showToast('🔄 Stats reset');
                });
            }

            // Initial formatting
            updateStatDisplay('projects');
            updateStatDisplay('followers');
            updateStatDisplay('likes');

            // Welcome toast
            setTimeout(() => {
                showToast('✨ Click stats to interact');
            }, 700);

        })();