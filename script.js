let button = document.getElementById("button");
let modeToggle = document.getElementById("mode-toggle");

let currentMode = "HEX"; // Can be "HEX" or "RGB"
let currentPalette = null; // Store current generated colors so we can map them when toggling

// Generates a random base Hue from 0 to 360 (degrees on a color wheel)
function generateRandomHue() {
    return Math.floor(Math.random() * 360);
}

// Converts HSL values to a Hex code string
function hslToHex(h, s, l) {
    l /= 100;
    const a = s * Math.min(l, 1 - l) / 100;
    const f = n => {
        const k = (n + h / 30) % 12;
        const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
        return Math.round(255 * color).toString(16).padStart(2, '0'); // convert to hex
    };
    return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

// Converts HSL values to an RGB string
function hslToRgbString(h, s, l) {
    l /= 100;
    const a = s * Math.min(l, 1 - l) / 100;
    const f = n => {
        const k = (n + h / 30) % 12;
        const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
        return Math.round(255 * color);
    };
    return `rgb(${f(0)}, ${f(8)}, ${f(4)})`;
}

// Determines if text should be black or white based on WCAG contrast guidelines
function getContrastTextColor(h, s, l) {
    l /= 100;
    const a = s * Math.min(l, 1 - l) / 100;
    const f = n => {
        const k = (n + h / 30) % 12;
        return l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1); // returns 0-1 RGB
    };

    const r = f(0);
    const g = f(8);
    const b = f(4);

    // Calculate relative luminance
    const luminanceVals = [r, g, b].map(function (v) {
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });

    const luminance = luminanceVals[0] * 0.2126 + luminanceVals[1] * 0.7152 + luminanceVals[2] * 0.0722;

    // The WCAG threshold for switching between black and white text is ~0.179
    return luminance > 0.179 ? "#000000" : "#FFFFFF";
}

// Renders the colors onto the UI
function renderColors() {
    if (!currentPalette) return;

    for (let i = 1; i <= 5; i++) {
        let colorBox = document.getElementById(`color${i}`);
        let colorData = currentPalette[i - 1];

        // We construct an HSL color string for the background color
        let newColorHSL = `hsl(${colorData.h}, ${colorData.s}%, ${colorData.l}%)`;

        // Calculate the best text color (black or white) for accessibility
        let textColor = getContrastTextColor(colorData.h, colorData.s, colorData.l);

        // Update the background color of the box using HSL
        colorBox.style.backgroundColor = newColorHSL;

        // Update the inner text of the h1 inside the box based on the current mode
        let titleText = colorBox.querySelector("h1");
        if (currentMode === "HEX") {
            titleText.innerText = hslToHex(colorData.h, colorData.s, colorData.l);
        } else {
            titleText.innerText = hslToRgbString(colorData.h, colorData.s, colorData.l);
        }

        // Update the color of the text so it is always readable
        titleText.style.color = textColor;

        // Update the copy icon color to match the text
        let copyIcon = colorBox.querySelector(".copy-icon");
        if (copyIcon) {
            copyIcon.style.color = textColor;
        }
    }
}

// Generate new colors
button.addEventListener("click", function () {
    this.blur(); // remove focus so spacebar doesn't native-click it
    let baseHue = generateRandomHue();
    
    // Using a more dynamic spread to make palettes look even cooler
    let lightnesses = [15, 30, 50, 70, 85];
    
    currentPalette = [];
    for (let i = 0; i < 5; i++) {
        currentPalette.push({
            h: baseHue,
            s: 70, // Keep saturation somewhat vibrant for modern feel
            l: lightnesses[i]
        });
    }

    renderColors();
});

// Also trigger generation when user presses the spacebar! (like Coolors)
document.addEventListener("keydown", function(event) {
    if (event.code === "Space") {
        event.preventDefault(); // prevent default scroll behavior or native button click
        if (document.activeElement) document.activeElement.blur(); // unfocus anything
        button.click();
    }
});

// Toggle mode between HEX and RGB
modeToggle.addEventListener("click", function (event) {
    event.preventDefault();
    this.blur(); // remove focus so spacebar doesn't native-click it
    if (currentMode === "HEX") {
        currentMode = "RGB";
        modeToggle.innerText = "Switch to HEX";
    } else {
        currentMode = "HEX";
        modeToggle.innerText = "Switch to RGB";
    }
    
    // Update the UI if a palette has already been generated
    renderColors();
});

// Setup click event listeners for the copy icons
let toast = document.getElementById("toast");
let toastTimeout;

for (let i = 1; i <= 5; i++) {
    let colorBox = document.getElementById(`color${i}`);
    let copyIcon = colorBox.querySelector(".copy-icon");

    if (copyIcon) {
        copyIcon.addEventListener("click", function (e) {
            e.stopPropagation(); // prevent box click issues if any
            let textToCopy = colorBox.querySelector("h1").innerText;
            if (textToCopy && textToCopy !== "Hex Codes" && textToCopy !== "RGB Codes") {
                // Use the Clipboard API to copy the text 
                navigator.clipboard.writeText(textToCopy).then(() => {
                    // Flash the icon briefly to show it worked
                    let originalOpacity = copyIcon.style.opacity;
                    copyIcon.style.opacity = "0.2";
                    setTimeout(() => {
                        copyIcon.style.opacity = originalOpacity || "";
                    }, 150);

                    // Show success toast message
                    if (toast) {
                        toast.innerText = `${textToCopy} copied to clipboard!`;
                        toast.classList.add("show");

                        // Clear any existing timeout so it doesn't hide early if clicked rapidly
                        clearTimeout(toastTimeout);

                        // Hide the toast after 2.5 seconds
                        toastTimeout = setTimeout(() => {
                            toast.classList.remove("show");
                        }, 2500);
                    }
                });
            }
        });
    }
}

// Automatically generate a palette on page load
button.click();
