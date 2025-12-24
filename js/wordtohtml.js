/**
 * Text to HTML Converter
 * A professional tool for converting visual text to HTML and cleaning markup
 * @version 2.0
 * @author wordtohtml.com
 */

(function() {
    'use strict';

    // ============================================
    // Configuration & State Management
    // ============================================

    const AppState = {
        visualEditor: null,
        codeEditor: null,
        undoStack: [],
        maxUndoSteps: 50,
        cleaningOptions: {
            inlineStyles: true,
            classesIds: true,
            emptyTags: true,
            singleSpaceTags: true,
            successiveSpaces: true,
            comments: true,
            tagAttributes: true,
            allTags: false
        },
        indentationLevel: 0
    };

    // ============================================
    // TinyMCE Visual Editor Initialization
    // ============================================

    function initializeVisualEditor(initialContent) {
        tinymce.init({
            selector: 'textarea#textEditor',
            theme: 'modern',
            convert_urls: false,
            entity_encoding: 'named',
            plugins: [
                'advlist autolink link image lists charmap print preview hr anchor',
                'searchreplace wordcount visualblocks visualchars code fullscreen insertdatetime media nonbreaking',
                'table directionality paste textcolor'
            ],
            toolbar: false,
            menubar: false,
            statusbar: false,
            style_formats: [
                { title: 'Heading 1', format: 'h1' },
                { title: 'Heading 2', format: 'h2' },
                { title: 'Heading 3', format: 'h3' },
                { title: 'Heading 4', format: 'h4' },
                { title: 'Paragraph', format: 'p' },
                { title: 'Block Quote', format: 'blockquote' }
            ],
            height: '800px',
            content_style: 'body { background-color: #ffffff; color: #2c3e50; font-family: "JetBrains Mono", Consolas, monospace; padding: 15px; font-size: 14px; }',
            setup: function(editor) {
                AppState.visualEditor = editor;

                // Only sync when user stops typing or leaves the editor
                let typingTimer;
                editor.on('keyup', function() {
                    clearTimeout(typingTimer);
                    typingTimer = setTimeout(function() {
                        syncVisualToCode();
                    }, 2000); // Wait 2 seconds after user stops typing
                });

                editor.on('blur', syncVisualToCode); // Sync when leaving editor

                // Scroll sync from TinyMCE to CodeMirror
                let isSyncingScrollFromTiny = false;
                editor.on('init', function() {
                    // Only load demo content if no initial content is provided
                    if (initialContent !== undefined && initialContent !== null) {
                        editor.setContent(initialContent);
                    } else {
                        loadDemoContent();
                    }

                    const tinyWin = editor.getWin();
                    tinyWin.addEventListener('scroll', function() {
                        if (isSyncingScrollFromTiny) return;

                        const tinyDoc = editor.getDoc();
                        const scrollTop = tinyWin.pageYOffset || tinyDoc.documentElement.scrollTop;
                        const maxScroll = tinyDoc.documentElement.scrollHeight - tinyWin.innerHeight;
                        const scrollPercentage = maxScroll > 0 ? scrollTop / maxScroll : 0;

                        if (AppState.codeEditor) {
                            isSyncingScrollFromTiny = true;
                            const codeScrollInfo = AppState.codeEditor.getScrollInfo();
                            const codeMaxScroll = codeScrollInfo.height - codeScrollInfo.clientHeight;
                            AppState.codeEditor.scrollTo(0, codeMaxScroll * scrollPercentage);
                            setTimeout(() => { isSyncingScrollFromTiny = false; }, 50);
                        }
                    });
                });
            }
        });
    }

    // ============================================
    // CodeMirror Code Editor Initialization
    // ============================================

    function initializeCodeEditor() {
        AppState.codeEditor = CodeMirror(document.getElementById('codemirrorEditor'), {
            value: '',
            lineNumbers: true,
            styleActiveLine: true,
            mode: 'text/html',
            lineWrapping: true,
            matchTags: { bothTags: true }
        });

        // Debounced change handler for CodeMirror
        let codeChangeTimeout = null;
        AppState.codeEditor.on('change', function() {
            if (codeChangeTimeout) {
                clearTimeout(codeChangeTimeout);
            }
            codeChangeTimeout = setTimeout(syncCodeToVisual, 300);
        });

        // Scroll sync from CodeMirror to TinyMCE
        let isSyncingScroll = false;
        AppState.codeEditor.on('scroll', function() {
            if (isSyncingScroll) return;

            const codeScrollInfo = AppState.codeEditor.getScrollInfo();
            const codeScrollPercentage = codeScrollInfo.top / (codeScrollInfo.height - codeScrollInfo.clientHeight);

            if (AppState.visualEditor && AppState.visualEditor.getWin()) {
                isSyncingScroll = true;
                const tinyWin = AppState.visualEditor.getWin();
                const tinyDoc = AppState.visualEditor.getDoc();
                const maxScroll = tinyDoc.documentElement.scrollHeight - tinyWin.innerHeight;
                tinyWin.scrollTo(0, maxScroll * codeScrollPercentage);
                setTimeout(() => { isSyncingScroll = false; }, 50);
            }
        });
    }

    // ============================================
    // Synchronization Functions
    // ============================================

    let isUpdatingFromVisual = false;
    let isUpdatingFromCode = false;

    function syncVisualToCode() {
        if (!AppState.visualEditor || isUpdatingFromCode) return;

        isUpdatingFromVisual = true;
        const htmlContent = AppState.visualEditor.getContent();

        // Only update if content actually changed
        if (AppState.codeEditor && AppState.codeEditor.getValue() !== htmlContent) {
            const scrollInfo = AppState.codeEditor.getScrollInfo();
            AppState.codeEditor.setValue(htmlContent);
            AppState.codeEditor.scrollTo(scrollInfo.left, scrollInfo.top);
        }

        updateCharacterCount();
        isUpdatingFromVisual = false;
    }

    function syncCodeToVisual() {
        if (!AppState.visualEditor || !AppState.codeEditor || isUpdatingFromVisual) return;

        try {
            isUpdatingFromCode = true;
            const codeContent = AppState.codeEditor.getValue();

            // Only update if content actually changed
            if (AppState.visualEditor.getContent() !== codeContent) {
                AppState.visualEditor.setContent(codeContent);
            }

            updateCharacterCount();
            isUpdatingFromCode = false;
        } catch (error) {
            console.warn('Error syncing code to visual:', error);
            isUpdatingFromCode = false;
        }
    }

    function updateCharacterCount() {
        const content = AppState.codeEditor.getValue();
        const charCount = content.length;
        const countElement = document.getElementById('inputLength');

        if (countElement) {
            countElement.textContent = `Characters: ${charCount}`;

            // Highlight if too long
            if (charCount > 50000) {
                countElement.style.color = '#AD2D3A';
                countElement.style.fontWeight = 'bold';
            } else {
                countElement.style.color = '#444';
                countElement.style.fontWeight = 'normal';
            }
        }
    }

    // ============================================
    // Demo Content
    // ============================================

    function loadDemoContent() {
        const demoHTML = `<p class="demo-title">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; <span style="background: #451664ff; color: #fff;"> &nbsp;Word </span>&nbsp;To&nbsp;HTML&nbsp;Converter</p>
<p class="intro">Convert your visual text documents to HTML code instantly. Edit and clean your markup with a couple of clicks.</p>
<h2>How to use the Word to HTML converter?</h2>
<ul>
    <li>Paste a visual document to the left to convert it to HTML</li>
    <li>Paste your HTML code on the right to preview the document</li>
</ul>
<p><strong>Press the <span style="display: inline-block; background: #451664ff; color: #fff; padding: 5px 15px; border-radius: 8px;">Clean</span> button to execute the checked HTML cleaning options.</strong></p>
<p class="aligncenter">Erase the page to get started.</p>`;

        try {
            if (AppState.codeEditor) {
                AppState.codeEditor.setValue(demoHTML);
            }
            if (AppState.visualEditor && AppState.visualEditor.setContent) {
                AppState.visualEditor.setContent(demoHTML);
            }
            updateCharacterCount();
        } catch (error) {
            console.warn('Error loading demo content:', error);
        }
    }

    function loadLoremIpsum() {
        const loremHTML = `<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
<p>Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p>
<p>Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.</p>
<p>Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.</p>`;

        try {
            saveToUndo();
            if (AppState.codeEditor) {
                AppState.codeEditor.setValue(loremHTML);
            }
            if (AppState.visualEditor && AppState.visualEditor.setContent) {
                AppState.visualEditor.setContent(loremHTML);
            }
            updateCharacterCount();
        } catch (error) {
            console.warn('Error loading lorem ipsum:', error);
        }
    }

    // ============================================
    // Undo/Redo Functionality
    // ============================================

    function saveToUndo() {
        if (!AppState.codeEditor) return;

        try {
            const currentContent = AppState.codeEditor.getValue();
            AppState.undoStack.push(currentContent);

            if (AppState.undoStack.length > AppState.maxUndoSteps) {
                AppState.undoStack.shift();
            }
        } catch (error) {
            console.warn('Error saving to undo:', error);
        }
    }

    function performUndo() {
        if (AppState.undoStack.length > 0) {
            try {
                const previousContent = AppState.undoStack.pop();
                if (AppState.codeEditor) {
                    AppState.codeEditor.setValue(previousContent);
                }
                if (AppState.visualEditor && AppState.visualEditor.setContent) {
                    AppState.visualEditor.setContent(previousContent);
                }
                updateCharacterCount();
            } catch (error) {
                console.warn('Error performing undo:', error);
            }
        }
    }

    function clearPage() {
        try {
            saveToUndo();
            if (AppState.codeEditor) {
                AppState.codeEditor.setValue('');
            }
            if (AppState.visualEditor && AppState.visualEditor.setContent) {
                AppState.visualEditor.setContent('');
            }
            updateCharacterCount();
        } catch (error) {
            console.warn('Error clearing page:', error);
        }
    }

    // ============================================
    // HTML Cleaning Functions
    // ============================================

    const HTMLCleaner = {
        removeInlineStyles: function(html) {
            return html.replace(/\s*style\s*=\s*["'][^"']*["']/gi, '');
        },

        removeClassesAndIds: function(html) {
            html = html.replace(/\s*class\s*=\s*["'][^"']*["']/gi, '');
            html = html.replace(/\s*id\s*=\s*["'][^"']*["']/gi, '');
            return html;
        },

        removeEmptyTags: function(html) {
            let cleaned = html;
            let previousLength;

            do {
                previousLength = cleaned.length;
                cleaned = cleaned.replace(/<(\w+)[^>]*>\s*<\/\1>/gi, '');
            } while (cleaned.length < previousLength);

            return cleaned;
        },

        removeSingleSpaceTags: function(html) {
            return html.replace(/<(\w+)[^>]*>\s<\/\1>/gi, '');
        },

        removeSuccessiveSpaces: function(html) {
            html = html.replace(/&nbsp;&nbsp;/g, '&nbsp;');
            html = html.replace(/\s{2,}/g, ' ');
            return html;
        },

        removeComments: function(html) {
            return html.replace(/<!--[\s\S]*?-->/g, '');
        },

        removeTagAttributes: function(html) {
            return html.replace(/<(\w+)\s+[^>]*?>/gi, function(match, tagName) {
                const srcMatch = match.match(/src\s*=\s*["']([^"']*)["']/i);
                const hrefMatch = match.match(/href\s*=\s*["']([^"']*)["']/i);
                const altMatch = match.match(/alt\s*=\s*["']([^"']*)["']/i);

                let result = '<' + tagName;
                if (srcMatch) result += ' src="' + srcMatch[1] + '"';
                if (hrefMatch) result += ' href="' + hrefMatch[1] + '"';
                if (altMatch) result += ' alt="' + altMatch[1] + '"';
                result += '>';

                return result;
            });
        },

        removeAllTags: function(html) {
            return html.replace(/<[^>]*>/g, '');
        },

        formatIndentation: function(html) {
            let formatted = '';
            let indent = 0;
            const tab = '  ';

            html.split(/>\s*</).forEach(function(node, index) {
                if (index > 0) formatted += '<';
                if (node.match(/^\/\w/)) indent--;
                formatted += (indent > 0 ? '\n' + tab.repeat(indent) : '') + node;
                if (node.match(/^<?\w[^>]*[^\/]$/) && !node.startsWith('input') && !node.startsWith('br') && !node.startsWith('img')) {
                    indent++;
                }
                if (index < html.split(/>\s*</).length - 1) formatted += '>';
            });

            return formatted;
        },

        compressHTML: function(html) {
            html = html.replace(/>\s+</g, '><');
            html = html.replace(/\s{2,}/g, ' ');
            html = html.replace(/\n/g, '');
            return html.trim();
        }
    };

    // ============================================
    // Cleaning Operations
    // ============================================

    function executeCleaningOption(optionNumber) {
        saveToUndo();
        let html = AppState.codeEditor.getValue();

        switch(optionNumber) {
            case 1: // Inline styles
                html = HTMLCleaner.removeInlineStyles(html);
                break;
            case 2: // Classes & IDs
                html = HTMLCleaner.removeClassesAndIds(html);
                break;
            case 3: // Empty tags
                html = HTMLCleaner.removeEmptyTags(html);
                break;
            case 4: // Tags with 1 space
                html = HTMLCleaner.removeSingleSpaceTags(html);
                break;
            case 5: // Successive spaces
                html = HTMLCleaner.removeSuccessiveSpaces(html);
                break;
            case 6: // Comments
                html = HTMLCleaner.removeComments(html);
                break;
            case 7: // Tag attributes
                html = HTMLCleaner.removeTagAttributes(html);
                break;
            case 8: // All tags
                html = HTMLCleaner.removeAllTags(html);
                break;
        }

        try {
            if (AppState.codeEditor) {
                AppState.codeEditor.setValue(html);
            }
            if (AppState.visualEditor && AppState.visualEditor.setContent) {
                AppState.visualEditor.setContent(html);
            }
            updateCharacterCount();
        } catch (error) {
            console.warn('Error executing cleaning option:', error);
        }
    }

    function executeAllCheckedOptions() {
        saveToUndo();
        let html = AppState.codeEditor.getValue();

        // Apply all checked cleaning options
        if (AppState.cleaningOptions.inlineStyles) {
            html = HTMLCleaner.removeInlineStyles(html);
        }
        if (AppState.cleaningOptions.classesIds) {
            html = HTMLCleaner.removeClassesAndIds(html);
        }
        if (AppState.cleaningOptions.emptyTags) {
            html = HTMLCleaner.removeEmptyTags(html);
        }
        if (AppState.cleaningOptions.singleSpaceTags) {
            html = HTMLCleaner.removeSingleSpaceTags(html);
        }
        if (AppState.cleaningOptions.successiveSpaces) {
            html = HTMLCleaner.removeSuccessiveSpaces(html);
        }
        if (AppState.cleaningOptions.comments) {
            html = HTMLCleaner.removeComments(html);
        }
        if (AppState.cleaningOptions.tagAttributes) {
            html = HTMLCleaner.removeTagAttributes(html);
        }
        if (AppState.cleaningOptions.allTags) {
            html = HTMLCleaner.removeAllTags(html);
        }

        try {
            if (AppState.codeEditor) {
                AppState.codeEditor.setValue(html);
            }
            if (AppState.visualEditor && AppState.visualEditor.setContent) {
                AppState.visualEditor.setContent(html);
            }
            updateCharacterCount();
        } catch (error) {
            console.warn('Error executing all cleaning options:', error);
        }
    }

    function toggleIndentation() {
        saveToUndo();
        let html = AppState.codeEditor.getValue();

        AppState.indentationLevel = (AppState.indentationLevel + 1) % 3;

        if (AppState.indentationLevel === 1) {
            html = HTMLCleaner.formatIndentation(html);
        } else if (AppState.indentationLevel === 2) {
            html = HTMLCleaner.compressHTML(html);
        }

        try {
            if (AppState.codeEditor) {
                AppState.codeEditor.setValue(html);
            }
            if (AppState.visualEditor && AppState.visualEditor.setContent) {
                AppState.visualEditor.setContent(html);
            }
            updateCharacterCount();
        } catch (error) {
            console.warn('Error toggling indentation:', error);
        }
    }

    function compressHTML() {
        saveToUndo();
        let html = AppState.codeEditor.getValue();
        html = HTMLCleaner.compressHTML(html);

        try {
            if (AppState.codeEditor) {
                AppState.codeEditor.setValue(html);
            }
            if (AppState.visualEditor && AppState.visualEditor.setContent) {
                AppState.visualEditor.setContent(html);
            }
            updateCharacterCount();
        } catch (error) {
            console.warn('Error compressing HTML:', error);
        }
    }



    // ============================================
    // Option Toggle Functions
    // ============================================

    function toggleCleaningOption(optionName) {
        AppState.cleaningOptions[optionName] = !AppState.cleaningOptions[optionName];
        updateOptionUI(optionName);
    }

    function updateOptionUI(optionName) {
        const optionMap = {
            'inlineStyles': 1,
            'classesIds': 2,
            'emptyTags': 3,
            'singleSpaceTags': 4,
            'successiveSpaces': 5,
            'comments': 6,
            'tagAttributes': 7,
            'allTags': 8
        };

        const optionNumber = optionMap[optionName];
        const checkbox = document.getElementById('Clean00' + optionNumber);

        if (checkbox) {
            checkbox.checked = AppState.cleaningOptions[optionName];
        }
    }

    // ============================================
    // Event Listeners Setup
    // ============================================

    function setupEventListeners() {
        // Cleaning option checkboxes
        document.querySelectorAll('input[type="checkbox"][data-option]').forEach(function(checkbox) {
            checkbox.addEventListener('change', function() {
                const optionNumber = parseInt(this.getAttribute('data-option'));
                const optionMap = ['', 'inlineStyles', 'classesIds', 'emptyTags', 'singleSpaceTags', 'successiveSpaces', 'comments', 'tagAttributes', 'allTags'];
                const optionName = optionMap[optionNumber];
                AppState.cleaningOptions[optionName] = this.checked;
            });
        });

        // Main clean button
        const cleanButton = document.querySelector('.doSourceClean');
        if (cleanButton) {
            cleanButton.addEventListener('click', executeAllCheckedOptions);
        }

        // Undo button
        const undoButton = document.getElementById('undo');
        if (undoButton) {
            undoButton.addEventListener('click', performUndo);
        }

        // Clear page button
        const clearButton = document.getElementById('clearPage');
        if (clearButton) {
            clearButton.addEventListener('click', clearPage);
        }

        // Load demo button
        const demoButton = document.querySelector('.loadDemoText');
        if (demoButton) {
            demoButton.addEventListener('click', loadDemoContent);
        }

        // Lorem ipsum button
        const loremButton = document.querySelector('.loremIpsum');
        if (loremButton) {
            loremButton.addEventListener('click', loadLoremIpsum);
        }

        // Indentation toggle
        const indentButton = document.getElementById('intentationSet');
        if (indentButton) {
            indentButton.addEventListener('click', toggleIndentation);
        }

        // Compress button
        const compressButton = document.querySelector('.sourceMinimizer');
        if (compressButton) {
            compressButton.addEventListener('click', compressHTML);
        }
    }

    // ============================================
    // Initialization
    // ============================================

    function initialize() {
        // Initialize editors
        initializeCodeEditor();
        initializeVisualEditor();

        // Setup event listeners
        setupEventListeners();

        // Initialize UI state
        Object.keys(AppState.cleaningOptions).forEach(function(optionName) {
            updateOptionUI(optionName);
        });

        console.log('Text to HTML Converter initialized successfully');
    }

    // Start the application when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initialize);
    } else {
        initialize();
    }

})();
