# Text to HTML Converter

A professional, modern web application for converting visual text documents to clean HTML code with advanced cleaning and formatting options.

## 🌟 Features

### Core Functionality
- **WYSIWYG Editor**: Rich text editor powered by TinyMCE for visual content creation
- **Live Code Preview**: Real-time HTML code display with syntax highlighting via CodeMirror
- **Bi-directional Sync**: Changes in either editor automatically sync to the other

### HTML Cleaning Options
1. **Remove Inline Styles** - Strip all inline CSS styles from HTML
2. **Remove Classes & IDs** - Clean up class and ID attributes
3. **Remove Empty Tags** - Delete tags with no content
4. **Remove Single Space Tags** - Remove tags containing only whitespace
5. **Remove Successive Spaces** - Consolidate multiple spaces into one
6. **Remove Comments** - Strip HTML comments
7. **Remove Tag Attributes** - Clean attributes (preserves src, href, alt)
8. **Remove All Tags** - Extract plain text from HTML

### Additional Tools
- **Undo Functionality** - Revert to previous content state
- **Clear Page** - Start fresh with empty editors
- **Load Demo Content** - See example HTML formatting
- **Lorem Ipsum Generator** - Quick placeholder text
- **Code Indentation** - Format HTML with proper indentation
- **HTML Compression** - Minify HTML by removing whitespace
- **Character Encoding Toggle** - Switch between encoding modes
- **Character Counter** - Track document length

## 🚀 Getting Started

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Local web server (optional, for local development)

### Installation

1. Clone or download this repository
2. Open `index.html` in your web browser
3. For local development, use a local server:

```bash
# Using Python
python -m http.server 8000

# Using Node.js
npx http-server

# Using PHP
php -S localhost:8000
```

4. Navigate to `http://localhost:8000`

## 💻 Usage

### Basic Workflow
1. **Create Content**: Type or paste content in the left visual editor
2. **View HTML**: See the generated HTML code in the right editor
3. **Clean HTML**: Select cleaning options and click "Clean" button
4. **Copy Code**: Copy the cleaned HTML for use in your projects

### Cleaning Options
- Click on any cleaning option to toggle it on/off (checkmark indicates active)
- Click the play button (▶) next to an option to execute it immediately
- Click the main "Clean" button to apply all checked options at once

### Keyboard Shortcuts
- Visual editor supports standard formatting shortcuts (Ctrl+B for bold, etc.)
- Code editor supports standard text editing shortcuts

## 🎨 Design Features

### Modern UI/UX
- **Gradient Background**: Beautiful purple gradient backdrop
- **Glass Morphism**: Frosted glass effect on containers
- **Smooth Animations**: Hover effects and transitions
- **Responsive Design**: Works on desktop and mobile devices
- **Professional Typography**: Clean, readable fonts
- **Intuitive Controls**: Easy-to-use interface

### Color Scheme
- Primary: Purple gradient (#667eea to #764ba2)
- Background: White with transparency
- Accents: Soft shadows and borders
- Text: Dark gray for readability

## 🛠️ Technical Stack

### Libraries & Frameworks
- **TinyMCE** - WYSIWYG rich text editor
- **CodeMirror** - Code editor with syntax highlighting
- **jQuery** - DOM manipulation and utilities
- **jQuery UI** - UI interactions and effects

### Code Quality
- Clean, readable JavaScript (ES6+)
- Modular architecture with clear separation of concerns
- Comprehensive comments and documentation
- Consistent code style and formatting

## 📁 Project Structure

```
word-to-html/
├── index.html          # Main HTML file
├── wordtohtml.js       # Application JavaScript
├── wordtohtml.css      # Styles and design
├── README.md           # This file
├── jquery/             # jQuery library files
├── tiny/               # TinyMCE editor files
├── syntax/             # CodeMirror files
└── pics/               # Images and icons
```

## 🔧 Configuration

### Customizing Cleaning Options
Edit the `AppState.cleaningOptions` object in `wordtohtml.js`:

```javascript
cleaningOptions: {
    inlineStyles: true,      // Remove inline styles
    classesIds: true,        // Remove classes and IDs
    emptyTags: true,         // Remove empty tags
    singleSpaceTags: true,   // Remove single space tags
    successiveSpaces: true,  // Remove successive spaces
    comments: true,          // Remove comments
    tagAttributes: false,    // Remove tag attributes
    allTags: false          // Remove all tags
}
```

### Customizing Editor Height
Modify the `height` property in TinyMCE initialization:

```javascript
tinymce.init({
    // ...
    height: 680,  // Change this value
    // ...
});
```

## 🌐 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Opera (latest)

## 📝 License

Copyright © wordtohtml.com

## 🤝 Contributing

This is a client project. For contributions or suggestions, please contact the project owner.

## 📧 Contact

For questions or support, please visit [wordtohtml.com](https://wordtohtml.com/)

## 🎯 Future Enhancements

Potential features for future versions:
- Export to file functionality
- Import from file
- Custom cleaning rules
- Batch processing
- HTML validation
- Accessibility checker
- SEO optimization suggestions
- Dark mode theme
- Keyboard shortcuts customization
- Cloud save/load functionality

## 🙏 Acknowledgments

- TinyMCE for the excellent WYSIWYG editor
- CodeMirror for the powerful code editor
- jQuery team for the robust library
- All contributors and users of this tool

---

**Version 2.0** - Completely rewritten with modern JavaScript, enhanced UI/UX, and improved functionality.

