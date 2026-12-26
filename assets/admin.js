(function () {
    'use strict';

    function toArray(list) {
        return Array.prototype.slice.call(list || []);
    }

    function getLayoutInput(container) {
        var selector = container.getAttribute('data-layout-input');
        if (selector) {
            var target = document.querySelector(selector);
            if (target) {
                return target;
            }
        }
        return container.querySelector('.a11y-widget-admin-layout');
    }

    function updateSection(container) {
        var slugs = [];
        toArray(container.querySelectorAll('.a11y-widget-admin-feature')).forEach(function (feature) {
            var slug = feature.getAttribute('data-feature-slug');
            if (slug) {
                slugs.push(slug);
            }
        });

        var input = getLayoutInput(container);
        if (input) {
            input.value = slugs.join(',');
        }

        var empty = container.querySelector('.a11y-widget-admin-section__empty-message');
        if (empty) {
            if (slugs.length) {
                empty.setAttribute('hidden', 'hidden');
            } else {
                empty.removeAttribute('hidden');
            }
        }
    }

    function refreshAll(containers) {
        toArray(containers).forEach(updateSection);
    }

    function getSubfeaturesInput(container) {
        var selector = container.getAttribute('data-subfeatures-input');
        if (selector) {
            var target = document.querySelector(selector);
            if (target) {
                return target;
            }
        }

        return container.querySelector('.a11y-widget-admin-subfeatures-layout');
    }

    function updateSubfeatureContainer(container) {
        if (!container) {
            return;
        }

        var slugs = [];
        toArray(container.querySelectorAll('.a11y-widget-admin-subfeature')).forEach(function (subfeature) {
            var slug = subfeature.getAttribute('data-subfeature-slug');
            if (slug) {
                slugs.push(slug);
            }
        });

        var input = getSubfeaturesInput(container);
        if (input) {
            input.value = slugs.join(',');
        }
    }

    function refreshSubfeatureContainers(containers) {
        toArray(containers).forEach(updateSubfeatureContainer);
    }

    function updateProfileConfigCard(card) {
        if (!card) {
            return;
        }

        var enabledInput = card.querySelector('[data-profile-enabled]');
        var enabled = !enabledInput || enabledInput.checked;
        var checkedFeatures = [];

        card.classList.toggle('is-disabled', !enabled);

        toArray(card.querySelectorAll('[data-profile-feature-choice]')).forEach(function (input) {
            if (!input.checked) {
                return;
            }

            var label = input.getAttribute('data-profile-feature-label') || input.value || '';
            if (label) {
                checkedFeatures.push(label);
            }
        });

        var summary = card.querySelector('[data-profile-summary]');
        if (summary) {
            summary.textContent = checkedFeatures.join(', ');
        }

        var empty = card.querySelector('[data-profile-summary-empty]');
        if (empty) {
            if (checkedFeatures.length) {
                empty.setAttribute('hidden', 'hidden');
            } else {
                empty.removeAttribute('hidden');
            }
        }
    }

    function initProfileConfigCards(cards) {
        toArray(cards).forEach(function (card) {
            card.addEventListener('change', function (event) {
                var target = event.target;

                if (
                    target
                    && target.matches
                    && (
                        target.matches('[data-profile-enabled]')
                        || target.matches('[data-profile-feature-choice]')
                    )
                ) {
                    updateProfileConfigCard(card);
                }
            });

            updateProfileConfigCard(card);
        });
    }

    function initSetupAssistant(form) {
        if (!form) {
            return;
        }

        var modeSummary = form.querySelector('[data-setup-summary-mode]');
        var scopeSummary = form.querySelector('[data-setup-summary-scope]');
        var statementSummary = form.querySelector('[data-setup-summary-statement]');
        var feedbackSummary = form.querySelector('[data-setup-summary-feedback]');
        var statementToggle = form.querySelector('#a11y-widget-setup-statement-enabled');
        var feedbackToggle = form.querySelector('#a11y-widget-setup-feedback-enabled');

        function checkedInput(name) {
            return form.querySelector('input[name="' + name + '"]:checked');
        }

        function summaryLabel(input) {
            return input ? (input.getAttribute('data-setup-summary-label') || input.value || '') : '';
        }

        function syncDependent(toggle) {
            if (!toggle) {
                return;
            }

            var selector = toggle.getAttribute('data-setup-dependent');
            var control = selector ? form.querySelector(selector) : null;

            if (!control) {
                return;
            }

            control.disabled = !toggle.checked;
            control.setAttribute('aria-disabled', toggle.checked ? 'false' : 'true');

            var group = control.closest('.a11y-widget-admin-setup-field-group');
            if (group) {
                group.classList.toggle('is-dependent-disabled', !toggle.checked);
            }
        }

        function stateLabel(toggle) {
            if (!toggle) {
                return '';
            }

            return toggle.getAttribute(toggle.checked ? 'data-setup-enabled-label' : 'data-setup-disabled-label') || '';
        }

        function sync() {
            if (modeSummary) {
                modeSummary.textContent = summaryLabel(checkedInput('a11y_widget_setup_background_mode'));
            }
            if (scopeSummary) {
                scopeSummary.textContent = summaryLabel(checkedInput('a11y_widget_setup_feature_scope'));
            }
            if (statementSummary) {
                statementSummary.textContent = stateLabel(statementToggle);
            }
            if (feedbackSummary) {
                feedbackSummary.textContent = stateLabel(feedbackToggle);
            }

            syncDependent(statementToggle);
            syncDependent(feedbackToggle);
        }

        form.addEventListener('change', sync);
        form.addEventListener('submit', function () {
            toArray(form.querySelectorAll('[data-setup-dependent]')).forEach(function (toggle) {
                var selector = toggle.getAttribute('data-setup-dependent');
                var control = selector ? form.querySelector(selector) : null;
                if (control) {
                    control.disabled = false;
                }
            });
        });
        sync();
    }

    function initAdminPreview(root) {
        if (!root) {
            return;
        }

        var stage = root.querySelector('[data-a11y-preview-stage]');
        var frame = root.querySelector('[data-a11y-preview-frame]');
        var buttons = toArray(root.querySelectorAll('[data-a11y-preview-width]'));
        var hint = root.querySelector('[data-a11y-preview-hint]');

        if (!stage || !frame || !buttons.length) {
            return;
        }

        function selectWidth(button) {
            var width = parseInt(button.getAttribute('data-a11y-preview-width'), 10);
            if ([320, 390, 1440].indexOf(width) === -1) {
                return;
            }

            stage.setAttribute('data-preview-width', String(width));
            frame.setAttribute('width', String(width));
            frame.style.width = width + 'px';
            frame.style.maxWidth = '100%';

            buttons.forEach(function (candidate) {
                var selected = candidate === button;
                candidate.setAttribute('aria-pressed', selected ? 'true' : 'false');
                candidate.classList.toggle('button-primary', selected);
            });

            if (hint) {
                if (width <= 390) {
                    hint.textContent = hint.getAttribute('data-mobile-text') || hint.textContent;
                }
            }
        }

        buttons.forEach(function (button) {
            button.addEventListener('click', function () {
                selectWidth(button);
            });
        });

        // Keep initial 390 selection visually consistent after load.
        var initial = buttons.find(function (button) {
            return button.getAttribute('aria-pressed') === 'true';
        }) || buttons[1] || buttons[0];
        if (initial) {
            selectWidth(initial);
        }
    }

    function closestContainer(element) {
        while (element && element !== document) {
            if (element.classList && element.classList.contains('a11y-widget-admin-section__content')) {
                return element;
            }

            element = element.parentElement;
        }

        return null;
    }

    function updateSectionOrder(grid, input) {
        if (!grid || !input) {
            return;
        }

        var slugs = [];
        toArray(grid.querySelectorAll('.a11y-widget-admin-section')).forEach(function (section) {
            var slug = section.getAttribute('data-section');
            if (slug) {
                slugs.push(slug);
            }
        });

        input.value = slugs.join(',');
    }

    function closestSection(element) {
        while (element && element !== document) {
            if (element.classList && element.classList.contains('a11y-widget-admin-section')) {
                return element;
            }

            element = element.parentElement;
        }

        return null;
    }

    function getSectionDragAfterElement(grid, y) {
        var siblings = toArray(grid.querySelectorAll('.a11y-widget-admin-section:not(.a11y-widget-admin-section--dragging)'));
        var closest = {
            offset: Number.NEGATIVE_INFINITY,
            element: null
        };

        siblings.forEach(function (section) {
            var box = section.getBoundingClientRect();
            var offset = y - box.top - box.height / 2;

            if (offset < 0 && offset > closest.offset) {
                closest = {
                    offset: offset,
                    element: section
                };
            }
        });

        return closest.element;
    }

    function closestSubfeatureContainer(element) {
        while (element && element !== document) {
            if (element.classList && element.classList.contains('a11y-widget-admin-subfeatures')) {
                return element;
            }

            element = element.parentElement;
        }

        return null;
    }

    function getSubfeatureDragAfterElement(container, y) {
        var siblings = toArray(container.querySelectorAll('.a11y-widget-admin-subfeature:not(.a11y-widget-admin-subfeature--dragging)'));
        var closest = {
            offset: Number.NEGATIVE_INFINITY,
            element: null
        };

        siblings.forEach(function (child) {
            var box = child.getBoundingClientRect();
            var offset = y - box.top - box.height / 2;

            if (offset < 0 && offset > closest.offset) {
                closest = {
                    offset: offset,
                    element: child
                };
            }
        });

        return closest.element;
    }

    function getDragAfterElement(container, y) {
        var siblings = toArray(container.querySelectorAll('.a11y-widget-admin-feature:not(.a11y-widget-admin-feature--dragging)'));
        var closest = {
            offset: Number.NEGATIVE_INFINITY,
            element: null
        };

        siblings.forEach(function (child) {
            var box = child.getBoundingClientRect();
            var offset = y - box.top - box.height / 2;

            if (offset < 0 && offset > closest.offset) {
                closest = {
                    offset: offset,
                    element: child
                };
            }
        });

        return closest.element;
    }

    function initSettingsTabs(tablist, settingsForm) {
        if (!tablist) {
            return;
        }

        var tabs = toArray(tablist.querySelectorAll('[data-a11y-settings-tab]'));
        var ownedNodes = settingsForm ? toArray(settingsForm.querySelectorAll(':scope > [data-a11y-settings-panel-owner]')) : [];
        var panelSpecs = tabs.map(function (tab) {
            var owner = tab.getAttribute('data-a11y-settings-owner') || '';
            var targetId = (tab.getAttribute('href') || '').replace(/^#/, '');
            var nodes = ownedNodes.filter(function (node) {
                return node.getAttribute('data-a11y-settings-panel-owner') === owner;
            });

            return {
                tab: tab,
                targetId: targetId,
                nodes: nodes,
                panel: nodes.length ? null : document.getElementById(targetId)
            };
        });

        if (!tabs.length || panelSpecs.some(function (spec) {
            return !spec.targetId || (!spec.nodes.length && !spec.panel);
        })) {
            return;
        }

        var panels = panelSpecs.map(function (spec) {
            var panel = spec.panel;

            if (spec.nodes.length) {
                panel = document.createElement('div');
                panel.id = spec.targetId;
                panel.className = 'a11y-widget-admin-settings-panel';
                spec.nodes[0].parentElement.insertBefore(panel, spec.nodes[0]);
                spec.nodes.forEach(function (node) {
                    if (node.id === spec.targetId) {
                        node.removeAttribute('id');
                    }
                    panel.appendChild(node);
                });
            }

            spec.tab.setAttribute('role', 'tab');
            spec.tab.setAttribute('aria-controls', spec.targetId);
            spec.tab.setAttribute('aria-selected', 'false');
            spec.tab.setAttribute('tabindex', '-1');
            panel.setAttribute('role', 'tabpanel');
            panel.setAttribute('aria-labelledby', spec.tab.id);
            panel.setAttribute('data-a11y-settings-panel', '');

            return panel;
        });

        tablist.setAttribute('role', 'tablist');

        function activate(tab, moveFocus, updateHash) {
            tabs.forEach(function (candidate, index) {
                var selected = candidate === tab;
                candidate.setAttribute('aria-selected', selected ? 'true' : 'false');
                candidate.setAttribute('tabindex', selected ? '0' : '-1');
                candidate.classList.toggle('nav-tab-active', selected);
                panels[index].hidden = !selected;
            });

            if (moveFocus) {
                tab.focus();
            }

            if (updateHash && window.history && window.history.replaceState) {
                window.history.replaceState(null, '', '#' + tab.getAttribute('aria-controls'));
            }
        }

        tabs.forEach(function (tab, index) {
            tab.addEventListener('click', function (event) {
                event.preventDefault();
                activate(tab, false, true);
            });
            tab.addEventListener('keydown', function (event) {
                var nextIndex = index;

                if ('ArrowRight' === event.key) {
                    nextIndex = (index + 1) % tabs.length;
                } else if ('ArrowLeft' === event.key) {
                    nextIndex = (index - 1 + tabs.length) % tabs.length;
                } else if ('Home' === event.key) {
                    nextIndex = 0;
                } else if ('End' === event.key) {
                    nextIndex = tabs.length - 1;
                } else {
                    return;
                }

                event.preventDefault();
                activate(tabs[nextIndex], true, true);
            });
        });

        var hash = window.location.hash ? window.location.hash.slice(1) : '';
        var initial = tabs.find(function (tab) {
            return tab.getAttribute('aria-controls') === hash;
        }) || tabs[0];

        tablist.classList.add('is-enhanced');
        activate(initial, false, false);
    }

    function initFeatureFilters(root, forceAllToggle) {
        if (!root) {
            return;
        }

        var search = root.querySelector('[data-a11y-feature-search]');
        var buttons = toArray(root.querySelectorAll('[data-a11y-feature-filter]'));
        var cards = toArray(document.querySelectorAll('.a11y-widget-admin-feature'));
        var status = root.querySelector('[data-a11y-feature-filter-status]');
        var empty = document.querySelector('[data-a11y-feature-filter-empty]');
        var filter = 'all';

        if (!search || !buttons.length || !cards.length) {
            return;
        }

        function isActive(card) {
            var toggles = toArray(card.querySelectorAll('[data-a11y-feature-toggle]'));

            return Boolean(forceAllToggle && forceAllToggle.checked) || toggles.some(function (toggle) {
                return !toggle.checked;
            });
        }

        function sync() {
            var query = search.value.trim().toLocaleLowerCase();
            var activeCount = 0;
            var visibleCount = 0;

            cards.forEach(function (card) {
                var active = isActive(card);
                var matchesQuery = !query || card.textContent.toLocaleLowerCase().indexOf(query) !== -1;
                var matchesFilter = 'all' === filter || ('active' === filter ? active : !active);
                var visible = matchesQuery && matchesFilter;

                activeCount += active ? 1 : 0;
                visibleCount += visible ? 1 : 0;
                card.hidden = !visible;
            });

            toArray(document.querySelectorAll('.a11y-widget-admin-section')).forEach(function (section) {
                var sectionCards = toArray(section.querySelectorAll('.a11y-widget-admin-feature'));
                section.hidden = Boolean(sectionCards.length) && sectionCards.every(function (card) { return card.hidden; });
            });

            buttons.forEach(function (button) {
                var value = button.getAttribute('data-a11y-feature-filter');
                var selected = value === filter;
                var count = cards.length;
                var countTarget = button.querySelector('[data-a11y-feature-count]');

                if ('active' === value) {
                    count = activeCount;
                } else if ('inactive' === value) {
                    count = cards.length - activeCount;
                }
                if (countTarget) {
                    countTarget.textContent = String(count);
                }
                button.setAttribute('aria-pressed', selected ? 'true' : 'false');
                button.classList.toggle('button-primary', selected);
            });

            if (empty) {
                empty.hidden = visibleCount !== 0;
            }
            if (status) {
                status.textContent = visibleCount + ' / ' + cards.length;
            }
        }

        buttons.forEach(function (button) {
            button.addEventListener('click', function () {
                filter = button.getAttribute('data-a11y-feature-filter') || 'all';
                sync();
            });
        });
        search.addEventListener('input', sync);
        toArray(document.querySelectorAll('[data-a11y-feature-toggle]')).forEach(function (toggle) {
            toggle.addEventListener('change', sync);
        });
        if (forceAllToggle) {
            forceAllToggle.addEventListener('change', sync);
        }
        sync();
    }

    window.A11yWidgetAdminInternals = Object.freeze({
        initSettingsTabs: initSettingsTabs
    });

    document.addEventListener('DOMContentLoaded', function () {
        var containers = toArray(document.querySelectorAll('.a11y-widget-admin-section__content'));
        var subfeatureContainers = toArray(document.querySelectorAll('.a11y-widget-admin-subfeatures'));
        var sectionGrid = document.querySelector('.a11y-widget-admin-grid');
        var sectionOrderInput = document.querySelector('[data-section-order-input]');
        var launcherGroups = toArray(document.querySelectorAll('[data-launcher-choice-group]'));
        var visualThemeGroups = toArray(document.querySelectorAll('[data-visual-theme-group]'));
        var forceAllToggle = document.getElementById('a11y-widget-force-all');
        var featureToggles = toArray(document.querySelectorAll('[data-a11y-feature-toggle]'));
        var colorControls = toArray(document.querySelectorAll('.a11y-widget-admin-appearance__color-control input[type="color"]'));
        var profileConfigCards = toArray(document.querySelectorAll('[data-profile-config-card]'));
        var setupForm = document.querySelector('[data-a11y-widget-setup-form]');
        var previewRoot = document.querySelector('[data-a11y-widget-preview]');
        var settingsForm = document.querySelector('[data-a11y-widget-settings-form]');
        var saveBar = document.querySelector('[data-a11y-widget-save-bar]');
        var saveStatus = document.querySelector('[data-a11y-widget-save-status]');
        var reorderStatus = document.querySelector('[data-a11y-widget-reorder-status]');
        var settingsTabs = document.querySelector('[data-a11y-settings-tabs]');
        var featureTools = document.querySelector('[data-a11y-feature-tools]');
        var initialFormState = '';
        var isSubmitting = false;

        initProfileConfigCards(profileConfigCards);
        initSetupAssistant(setupForm);
        initAdminPreview(previewRoot);
        initSettingsTabs(settingsTabs, settingsForm);
        initFeatureFilters(featureTools, forceAllToggle);

        colorControls.forEach(function (input) {
            var code = input.parentElement ? input.parentElement.querySelector('code') : null;

            input.addEventListener('input', function () {
                if (code) {
                    code.textContent = input.value;
                }
            });
        });

        function syncFeatureToggles() {
            var shouldDisable = forceAllToggle && forceAllToggle.checked;

            featureToggles.forEach(function (input) {
                if (shouldDisable) {
                    input.setAttribute('disabled', 'disabled');
                } else {
                    input.removeAttribute('disabled');
                }
            });
        }

        if (forceAllToggle) {
            forceAllToggle.addEventListener('change', syncFeatureToggles);
            syncFeatureToggles();
        }

        visualThemeGroups.forEach(function (group) {
            function syncVisualThemeState() {
                toArray(group.querySelectorAll('.a11y-widget-admin-appearance__preset')).forEach(function (label) {
                    label.classList.remove('a11y-widget-admin-appearance__preset--checked');
                });

                toArray(group.querySelectorAll('[data-visual-theme-choice]')).forEach(function (input) {
                    var label = input.closest('.a11y-widget-admin-appearance__preset');

                    if (input.checked && label) {
                        label.classList.add('a11y-widget-admin-appearance__preset--checked');
                    }
                });
            }

            group.addEventListener('change', syncVisualThemeState);
            syncVisualThemeState();
        });

        launcherGroups.forEach(function (group) {
            group.addEventListener('change', function (event) {
                var target = event.target;

                if (!target || !target.matches('[data-launcher-choice]')) {
                    return;
                }

                var labels = toArray(group.querySelectorAll('.a11y-widget-admin-launcher__label'));

                labels.forEach(function (label) {
                    label.classList.remove('a11y-widget-admin-launcher__label--checked');
                });

                toArray(group.querySelectorAll('[data-launcher-choice]')).forEach(function (input) {
                    var label = input.closest('.a11y-widget-admin-launcher__label');

                    if (input !== target) {
                        input.checked = false;

                        if (label) {
                            label.classList.remove('a11y-widget-admin-launcher__label--checked');
                        }

                        return;
                    }

                    if (target.checked && label) {
                        label.classList.add('a11y-widget-admin-launcher__label--checked');
                    }
                });
            });

            toArray(group.querySelectorAll('[data-launcher-choice]')).forEach(function (input) {
                if (input.checked) {
                    var label = input.closest('.a11y-widget-admin-launcher__label');

                    if (label) {
                        label.classList.add('a11y-widget-admin-launcher__label--checked');
                    }
                }
            });
        });

        function getFormState() {
            if (!settingsForm || !window.FormData) {
                return '';
            }

            var values = [];
            var formData = new window.FormData(settingsForm);

            formData.forEach(function (value, key) {
                values.push(key + '\u001f' + value);
            });

            return values.join('\u001e');
        }

        function updateSaveState() {
            if (!settingsForm || !saveBar) {
                return;
            }

            var isDirty = getFormState() !== initialFormState;

            saveBar.hidden = !isDirty;
            saveBar.setAttribute('aria-hidden', isDirty ? 'false' : 'true');

            if (saveStatus) {
                saveStatus.textContent = isDirty
                    ? (saveBar.getAttribute('data-unsaved-text') || '')
                    : (saveBar.getAttribute('data-saved-text') || '');
            }
        }

        function announceReorder(item, selector) {
            if (!reorderStatus || !item || !item.parentElement) {
                return;
            }

            var items = toArray(item.parentElement.children).filter(function (child) {
                return child.matches && child.matches(selector);
            });
            var position = items.indexOf(item) + 1;
            var label = item.getAttribute('data-reorder-label') || '';
            var movedToPosition = reorderStatus.getAttribute('data-moved-to-position') || '';
            var of = reorderStatus.getAttribute('data-of') || '';

            if (position > 0 && label) {
                reorderStatus.textContent = label + ' ' + movedToPosition + ' ' + position + ' ' + of + ' ' + items.length + '.';
            }
        }

        function updateReorderControls(selector) {
            toArray(document.querySelectorAll(selector)).forEach(function (item) {
                var siblings = toArray(item.parentElement.children).filter(function (child) {
                    return child.matches && child.matches(selector);
                });
                var position = siblings.indexOf(item);
                var up = item.querySelector('[data-a11y-widget-reorder-action="up"]');
                var down = item.querySelector('[data-a11y-widget-reorder-action="down"]');

                if (up) {
                    up.disabled = position <= 0;
                }

                if (down) {
                    down.disabled = position === -1 || position >= siblings.length - 1;
                }
            });
        }

        function updateAllReorderControls() {
            updateReorderControls('.a11y-widget-admin-section');
            updateReorderControls('.a11y-widget-admin-feature');
            updateReorderControls('.a11y-widget-admin-subfeature:not(.a11y-widget-admin-subfeature--static)');
        }

        function syncReorderState() {
            refreshAll(containers);
            refreshSubfeatureContainers(subfeatureContainers);
            if (sectionGrid && sectionOrderInput) {
                updateSectionOrder(sectionGrid, sectionOrderInput);
            }
            updateAllReorderControls();
            updateSaveState();
        }

        function moveWithButtons(button) {
            var kind = button.getAttribute('data-a11y-widget-reorder-kind');
            var direction = button.getAttribute('data-a11y-widget-reorder-action');
            var selectors = {
                section: '.a11y-widget-admin-section',
                feature: '.a11y-widget-admin-feature',
                subfeature: '.a11y-widget-admin-subfeature:not(.a11y-widget-admin-subfeature--static)'
            };
            var selector = selectors[kind];
            var item;
            var siblings;
            var position;
            var target;

            if (!selector || !direction) {
                return;
            }

            item = button.closest(selector);
            if (!item || !item.parentElement) {
                return;
            }

            siblings = toArray(item.parentElement.children).filter(function (child) {
                return child.matches && child.matches(selector);
            });
            position = siblings.indexOf(item);
            target = 'up' === direction ? siblings[position - 1] : siblings[position + 1];

            if (!target) {
                return;
            }

            if ('up' === direction) {
                item.parentElement.insertBefore(item, target);
            } else {
                item.parentElement.insertBefore(target, item);
            }

            syncReorderState();
            announceReorder(item, selector);
            button.focus();
        }

        document.addEventListener('click', function (event) {
            var button = event.target.closest('[data-a11y-widget-reorder-action]');

            if (button) {
                moveWithButtons(button);
            }
        });

        var draggedFeature = null;
        var featureOrigin = null;
        var featureNextSibling = null;
        var featureDropOccurred = false;
        var armedFeatureForDrag = null;

        function cleanupFeatureDrag() {
            containers.forEach(function (container) {
                container.classList.remove('a11y-widget-admin-section__content--drag-over');
            });

            if (draggedFeature) {
                draggedFeature.classList.remove('a11y-widget-admin-feature--dragging');
                draggedFeature = null;
            }

            featureOrigin = null;
            featureNextSibling = null;
            featureDropOccurred = false;
            armedFeatureForDrag = null;
        }

        var draggedSubfeature = null;
        var subfeatureOrigin = null;
        var subfeatureNextSibling = null;
        var subfeatureDropOccurred = false;
        var armedSubfeatureForDrag = null;

        function cleanupSubfeatureDrag() {
            subfeatureContainers.forEach(function (container) {
                container.classList.remove('a11y-widget-admin-subfeatures--drag-over');
            });

            if (draggedSubfeature) {
                draggedSubfeature.classList.remove('a11y-widget-admin-subfeature--dragging');
                draggedSubfeature = null;
            }

            subfeatureOrigin = null;
            subfeatureNextSibling = null;
            subfeatureDropOccurred = false;
        }

        function startFeatureDrag(feature, event) {
            if (!feature) {
                return;
            }

            var startedOnFeature = event && event.currentTarget === feature;
            if (!startedOnFeature && feature !== armedFeatureForDrag) {
                if (event) {
                    event.preventDefault();
                }
                armedFeatureForDrag = null;
                return;
            }

            armedFeatureForDrag = null;
            draggedFeature = feature;
            featureOrigin = feature.parentElement;
            featureNextSibling = feature.nextElementSibling;
            featureDropOccurred = false;

            feature.classList.add('a11y-widget-admin-feature--dragging');

            if (event && event.dataTransfer) {
                event.dataTransfer.effectAllowed = 'move';
                try {
                    event.dataTransfer.setData('text/plain', feature.getAttribute('data-feature-slug') || 'feature');

                    if (event.dataTransfer.setDragImage) {
                        var rect = feature.getBoundingClientRect();
                        var offsetX = 0;
                        var offsetY = 0;

                        if (typeof event.clientX === 'number' && typeof event.clientY === 'number') {
                            offsetX = event.clientX - rect.left;
                            offsetY = event.clientY - rect.top;
                        } else if (typeof event.offsetX === 'number' && typeof event.offsetY === 'number') {
                            offsetX = event.offsetX;
                            offsetY = event.offsetY;
                        }

                        event.dataTransfer.setDragImage(feature, offsetX, offsetY);
                    }
                } catch (err) {
                    // Ignore errors from browsers that disallow setting data.
                }
            }
        }

        function finishFeatureDrag(feature) {
            if (!feature || draggedFeature !== feature) {
                return;
            }

            if (!featureDropOccurred && featureOrigin) {
                if (featureNextSibling && featureNextSibling.parentNode === featureOrigin) {
                    featureOrigin.insertBefore(feature, featureNextSibling);
                } else {
                    featureOrigin.appendChild(feature);
                }
            }

            refreshAll(containers);
            refreshSubfeatureContainers(subfeatureContainers);
            syncReorderState();
            cleanupFeatureDrag();
        }

        function enableFeatureDrag(feature) {
            feature.setAttribute('draggable', 'true');

            feature.addEventListener('dragstart', function (event) {
                if (event.target !== feature) {
                    return;
                }

                startFeatureDrag(feature, event);
            });

            feature.addEventListener('dragend', function (event) {
                if (event.target !== feature) {
                    return;
                }

                finishFeatureDrag(feature);
            });

            var handle = feature.querySelector('.a11y-widget-admin-feature__handle');

            if (handle) {
                handle.setAttribute('draggable', 'true');

                handle.addEventListener('dragstart', function (event) {
                    startFeatureDrag(feature, event);
                    event.stopPropagation();
                });

                handle.addEventListener('dragend', function (event) {
                    finishFeatureDrag(feature);
                    event.stopPropagation();
                });
            }
        }

        function enableSubfeatureDrag(subfeature) {
            subfeature.setAttribute('draggable', 'true');

            subfeature.addEventListener('dragstart', function (event) {
                if (subfeature !== armedSubfeatureForDrag) {
                    event.preventDefault();
                    return;
                }

                armedSubfeatureForDrag = null;
                draggedSubfeature = subfeature;
                subfeatureOrigin = subfeature.parentElement;
                subfeatureNextSibling = subfeature.nextElementSibling;
                subfeatureDropOccurred = false;

                subfeature.classList.add('a11y-widget-admin-subfeature--dragging');

                if (event.dataTransfer) {
                    event.dataTransfer.effectAllowed = 'move';
                    try {
                        event.dataTransfer.setData('text/plain', subfeature.getAttribute('data-subfeature-slug') || 'subfeature');
                        if (event.dataTransfer.setDragImage) {
                            event.dataTransfer.setDragImage(subfeature, event.offsetX || 0, event.offsetY || 0);
                        }
                    } catch (err) {
                        // Ignore errors from browsers that disallow setting data.
                    }
                }
            });

            subfeature.addEventListener('dragend', function () {
                if (!subfeatureDropOccurred && subfeatureOrigin) {
                    if (subfeatureNextSibling && subfeatureNextSibling.parentNode === subfeatureOrigin) {
                        subfeatureOrigin.insertBefore(subfeature, subfeatureNextSibling);
                    } else {
                        subfeatureOrigin.appendChild(subfeature);
                    }
                }

                refreshSubfeatureContainers(subfeatureContainers);
                syncReorderState();
                cleanupSubfeatureDrag();
            });
        }

        containers.forEach(function (container) {
            toArray(container.querySelectorAll('.a11y-widget-admin-feature')).forEach(enableFeatureDrag);

            container.addEventListener('dragenter', function (event) {
                if (!draggedFeature) {
                    return;
                }
                event.preventDefault();
                container.classList.add('a11y-widget-admin-section__content--drag-over');
            });

            container.addEventListener('dragover', function (event) {
                if (!draggedFeature) {
                    return;
                }

                event.preventDefault();

                var afterElement = getDragAfterElement(container, event.clientY);

                if (!afterElement) {
                    container.appendChild(draggedFeature);
                } else if (afterElement !== draggedFeature) {
                    container.insertBefore(draggedFeature, afterElement);
                }
            });

            container.addEventListener('dragleave', function (event) {
                if (!draggedFeature) {
                    return;
                }

                if (!container.contains(event.relatedTarget)) {
                    container.classList.remove('a11y-widget-admin-section__content--drag-over');
                }
            });

            container.addEventListener('drop', function (event) {
                if (!draggedFeature) {
                    return;
                }

                event.preventDefault();
                featureDropOccurred = true;
                container.classList.remove('a11y-widget-admin-section__content--drag-over');
            });
        });

        document.addEventListener('mousedown', function (event) {
            var featureHandle = event.target.closest('.a11y-widget-admin-feature__handle');

            if (featureHandle) {
                armedFeatureForDrag = featureHandle.closest('.a11y-widget-admin-feature');
            } else {
                armedFeatureForDrag = null;
            }
        });

        document.addEventListener('touchstart', function (event) {
            var featureHandle = event.target.closest('.a11y-widget-admin-feature__handle');

            if (featureHandle) {
                armedFeatureForDrag = featureHandle.closest('.a11y-widget-admin-feature');
            } else {
                armedFeatureForDrag = null;
            }
        }, { passive: true });

        document.addEventListener('mouseup', function () {
            armedFeatureForDrag = null;
            armedSubfeatureForDrag = null;
        });

        document.addEventListener('touchend', function () {
            armedFeatureForDrag = null;
            armedSubfeatureForDrag = null;
        });

        subfeatureContainers.forEach(function (container) {
            container.addEventListener('mousedown', function (event) {
                var handle = event.target.closest('.a11y-widget-admin-subfeature__handle');
                if (handle && container.contains(handle)) {
                    armedSubfeatureForDrag = handle.closest('.a11y-widget-admin-subfeature');
                } else {
                    armedSubfeatureForDrag = null;
                }
            });

            container.addEventListener('touchstart', function (event) {
                var touchHandle = event.target.closest('.a11y-widget-admin-subfeature__handle');
                if (touchHandle && container.contains(touchHandle)) {
                    armedSubfeatureForDrag = touchHandle.closest('.a11y-widget-admin-subfeature');
                } else {
                    armedSubfeatureForDrag = null;
                }
            }, { passive: true });

            toArray(container.querySelectorAll('.a11y-widget-admin-subfeature')).forEach(enableSubfeatureDrag);

            container.addEventListener('dragenter', function (event) {
                if (!draggedSubfeature || draggedFeature) {
                    return;
                }

                event.preventDefault();
                container.classList.add('a11y-widget-admin-subfeatures--drag-over');
            });

            container.addEventListener('dragover', function (event) {
                if (!draggedSubfeature || draggedFeature) {
                    return;
                }

                event.preventDefault();

                var afterElement = getSubfeatureDragAfterElement(container, event.clientY);

                if (!afterElement) {
                    container.appendChild(draggedSubfeature);
                } else if (afterElement !== draggedSubfeature) {
                    container.insertBefore(draggedSubfeature, afterElement);
                }
            });

            container.addEventListener('dragleave', function (event) {
                if (!draggedSubfeature || draggedFeature) {
                    return;
                }

                if (!container.contains(event.relatedTarget)) {
                    container.classList.remove('a11y-widget-admin-subfeatures--drag-over');
                }
            });

            container.addEventListener('drop', function (event) {
                if (!draggedSubfeature || draggedFeature) {
                    return;
                }

                event.preventDefault();
                subfeatureDropOccurred = true;
                container.classList.remove('a11y-widget-admin-subfeatures--drag-over');
            });
        });

        var draggedSection = null;
        var sectionOrigin = null;
        var sectionNextSibling = null;
        var sectionDropOccurred = false;
        var armedSectionForDrag = null;

        function cleanupSectionDrag() {
            if (draggedSection) {
                draggedSection.classList.remove('a11y-widget-admin-section--dragging');
                draggedSection = null;
            }

            sectionOrigin = null;
            sectionNextSibling = null;
            sectionDropOccurred = false;
        }

        if (sectionGrid && sectionOrderInput) {
            var sections = toArray(sectionGrid.querySelectorAll('.a11y-widget-admin-section'));

            sectionGrid.addEventListener('mousedown', function (event) {
                var handle = event.target.closest('.a11y-widget-admin-section__handle');
                if (handle) {
                    armedSectionForDrag = handle.closest('.a11y-widget-admin-section');
                } else {
                    armedSectionForDrag = null;
                }
            });

            sectionGrid.addEventListener('touchstart', function (event) {
                var touchTarget = event.target.closest('.a11y-widget-admin-section__handle');
                if (touchTarget) {
                    armedSectionForDrag = touchTarget.closest('.a11y-widget-admin-section');
                } else {
                    armedSectionForDrag = null;
                }
            }, { passive: true });

            document.addEventListener('mouseup', function () {
                armedSectionForDrag = null;
                armedSubfeatureForDrag = null;
            });

            document.addEventListener('touchend', function () {
                armedSectionForDrag = null;
                armedSubfeatureForDrag = null;
            });

            sections.forEach(function (section) {
                section.setAttribute('draggable', 'true');

                section.addEventListener('dragstart', function (event) {
                    if (section !== armedSectionForDrag) {
                        event.preventDefault();
                        return;
                    }

                    armedSectionForDrag = null;

                    draggedSection = section;
                    sectionOrigin = section.parentElement;
                    sectionNextSibling = section.nextElementSibling;
                    sectionDropOccurred = false;
                    section.classList.add('a11y-widget-admin-section--dragging');

                    if (event.dataTransfer) {
                        event.dataTransfer.effectAllowed = 'move';
                        try {
                            event.dataTransfer.setData('text/plain', section.getAttribute('data-section') || 'section');
                        } catch (err) {
                            // Ignore errors from browsers that disallow setting data.
                        }
                    }
                });

                section.addEventListener('dragend', function () {
                    if (!sectionDropOccurred && sectionOrigin) {
                        if (sectionNextSibling && sectionNextSibling.parentNode === sectionOrigin) {
                            sectionOrigin.insertBefore(section, sectionNextSibling);
                        } else {
                            sectionOrigin.appendChild(section);
                        }
                    }

                    updateSectionOrder(sectionGrid, sectionOrderInput);
                    syncReorderState();
                    cleanupSectionDrag();
                });
            });

            sectionGrid.addEventListener('dragover', function (event) {
                if (!draggedSection) {
                    return;
                }

                event.preventDefault();

                var afterSection = getSectionDragAfterElement(sectionGrid, event.clientY);

                if (!afterSection) {
                    sectionGrid.appendChild(draggedSection);
                } else if (afterSection !== draggedSection) {
                    sectionGrid.insertBefore(draggedSection, afterSection);
                }

                updateSectionOrder(sectionGrid, sectionOrderInput);
            });

            sectionGrid.addEventListener('drop', function (event) {
                if (!draggedSection) {
                    return;
                }

                event.preventDefault();
                sectionDropOccurred = true;
                updateSectionOrder(sectionGrid, sectionOrderInput);
            });
        }

        document.addEventListener('drop', function (event) {
            if (draggedFeature && closestContainer(event.target)) {
                featureDropOccurred = true;
            }

            if (draggedSubfeature && closestSubfeatureContainer(event.target)) {
                subfeatureDropOccurred = true;
            }

            if (draggedSection) {
                if (closestSection(event.target) || (sectionGrid && sectionGrid.contains(event.target))) {
                    sectionDropOccurred = true;
                }
            }
        }, true);

        refreshAll(containers);
        refreshSubfeatureContainers(subfeatureContainers);
        if (sectionGrid && sectionOrderInput) {
            updateSectionOrder(sectionGrid, sectionOrderInput);
        }
        updateAllReorderControls();

        var feedbackSelectAll = document.querySelector('[data-feedback-select-all]');
        var feedbackSelections = Array.prototype.slice.call(document.querySelectorAll('[data-feedback-selection]'));

        if (feedbackSelectAll && feedbackSelections.length) {
            var syncFeedbackSelection = function () {
                var selectedCount = feedbackSelections.filter(function (input) {
                    return input.checked;
                }).length;

                feedbackSelectAll.checked = selectedCount === feedbackSelections.length;
                feedbackSelectAll.indeterminate = selectedCount > 0 && selectedCount < feedbackSelections.length;
            };

            feedbackSelectAll.addEventListener('change', function () {
                feedbackSelections.forEach(function (input) {
                    input.checked = feedbackSelectAll.checked;
                });
                feedbackSelectAll.indeterminate = false;
            });

            feedbackSelections.forEach(function (input) {
                input.addEventListener('change', syncFeedbackSelection);
            });
        }

        if (settingsForm) {
            initialFormState = getFormState();

            settingsForm.addEventListener('input', updateSaveState);
            settingsForm.addEventListener('change', updateSaveState);
            settingsForm.addEventListener('submit', function () {
                refreshAll(containers);
                refreshSubfeatureContainers(subfeatureContainers);
                if (sectionGrid && sectionOrderInput) {
                    updateSectionOrder(sectionGrid, sectionOrderInput);
                }
                isSubmitting = true;
                updateSaveState();
            });

            window.addEventListener('beforeunload', function (event) {
                if (isSubmitting || getFormState() === initialFormState) {
                    return;
                }

                event.preventDefault();
                event.returnValue = '';
            });
        }
    });
})();
