/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontSize: {
        "34ptW3": [
          "34px",
          {
            lineHeight: "41px",
            fontWeight: "300",
          },
        ],
        "32ptW3": [
          "32px",
          {
            lineHeight: "38px",
            fontWeight: "300",
          },
        ],
        "30ptW3": [
          "30px",
          {
            lineHeight: "36px",
            fontWeight: "300",
          },
        ],
        "28ptW3": [
          "28px",
          {
            lineHeight: "34px",
            fontWeight: "300",
          },
        ],
        "26ptW3": [
          "26px",
          {
            lineHeight: "32px",
            fontWeight: "300",
          },
        ],
        "24ptW3": [
          "24px",
          {
            lineHeight: "30px",
            fontWeight: "300",
          },
        ],
        "22ptW3": [
          "22px",
          {
            lineHeight: "28px",
            fontWeight: "300",
          },
        ],
        "21ptW3": [
          "21px",
          {
            lineHeight: "26px",
            fontWeight: "300",
          },
        ],
        "20ptW3": [
          "20px",
          {
            lineHeight: "25px",
            fontWeight: "300",
          },
        ],
        "19ptW3": [
          "19px",
          {
            lineHeight: "24px",
            fontWeight: "300",
          },
        ],
        "18ptW3": [
          "18px",
          {
            lineHeight: "23px",
            fontWeight: "300",
          },
        ],
        "17ptW3": [
          "17px",
          {
            lineHeight: "22px",
            fontWeight: "300",
          },
        ],
        "16ptW3": [
          "16px",
          {
            lineHeight: "21px",
            fontWeight: "300",
          },
        ],
        "15ptW3": [
          "15px",
          {
            lineHeight: "20px",
            fontWeight: "300",
          },
        ],
        "14ptW3": [
          "14px",
          {
            lineHeight: "19px",
            fontWeight: "300",
          },
        ],
        "13ptW3": [
          "13px",
          {
            lineHeight: "18px",
            fontWeight: "300",
          },
        ],
        "12ptW3": [
          "12px",
          {
            lineHeight: "16px",
            fontWeight: "300",
          },
        ],
        "11ptW3": [
          "11px",
          {
            lineHeight: "13px",
            fontWeight: "300",
          },
        ],
        "10ptW3": [
          "10px",
          {
            lineHeight: "12px",
            fontWeight: "300",
          },
        ],
        "9ptW3": [
          "10px",
          {
            lineHeight: "11px",
            fontWeight: "300",
          },
        ],
        "34ptW6": [
          "34px",
          {
            lineHeight: "41px",
            fontWeight: "600",
          },
        ],
        "32ptW6": [
          "34px",
          {
            lineHeight: "38px",
            fontWeight: "600",
          },
        ],
        "30ptW6": [
          "30px",
          {
            lineHeight: "36px",
            fontWeight: "600",
          },
        ],
        "28ptW6": [
          "28px",
          {
            lineHeight: "34px",
            fontWeight: "600",
          },
        ],
        "26ptW6": [
          "26px",
          {
            lineHeight: "32px",
            fontWeight: "600",
          },
        ],
        "24ptW6": [
          "24px",
          {
            lineHeight: "30px",
            fontWeight: "600",
          },
        ],
        "22ptW6": [
          "22px",
          {
            lineHeight: "28px",
            fontWeight: "600",
          },
        ],
        "21ptW6": [
          "21px",
          {
            lineHeight: "26px",
            fontWeight: "600",
          },
        ],
        "20ptW6": [
          "20px",
          {
            lineHeight: "25px",
            fontWeight: "600",
          },
        ],
        "19ptW6": [
          "19px",
          {
            lineHeight: "24px",
            fontWeight: "600",
          },
        ],
        "18ptW6": [
          "18px",
          {
            lineHeight: "23px",
            fontWeight: "600",
          },
        ],
        "17ptW6": [
          "17px",
          {
            lineHeight: "22px",
            fontWeight: "600",
          },
        ],
        "16ptW6": [
          "16px",
          {
            lineHeight: "21px",
            fontWeight: "600",
          },
        ],
        "15ptW6": [
          "15px",
          {
            lineHeight: "20px",
            fontWeight: "600",
          },
        ],
        "14ptW6": [
          "14px",
          {
            lineHeight: "19px",
            fontWeight: "600",
          },
        ],
        "13ptW6": [
          "13px",
          {
            lineHeight: "18px",
            fontWeight: "600",
          },
        ],
        "12ptW6": [
          "12px",
          {
            lineHeight: "16px",
            fontWeight: "600",
          },
        ],
        "11ptW6": [
          "11px",
          {
            lineHeight: "13px",
            fontWeight: "600",
          },
        ],
        "10ptW6": [
          "10px",
          {
            lineHeight: "12px",
            fontWeight: "600",
          },
        ],
        "9ptW6": [
          "9px",
          {
            lineHeight: "11px",
            fontWeight: "600",
          },
        ],
      },
      colors: {
        primary: {
          DEFAULT: "#0017C1",
          touch: "#00118F",
        },
        secondary: {
          touch: "#B2B9EC",
          errorTouch: "#F2C1C1",
        },
        error: {
          DEFAULT: "#C62828",
          touch: "#A12020",
        },
        dark: "#080808",
        default: "#414143",
        soft: "#757578",
        light: "#B4B4B7",
        pale: "#D8D8D8",
        veryPale: "#F1F1F4",
        extremelyPale: "#F8F8FB",
      },
      boxShadow: {
        medium:
          "0 2px 1px -1px rgba(0,0,0,0.2),0 1px 1px 0px rgba(0,0,0,0.14),0 1px 3px 0px rgba(0,0,0,0.12)",
      },
    },
    fontFamily: {
      sans: ["Noto Sans JP", "sans-serif"],
      body: [
        "Noto Sans CJK JP DemiLight",
        "ヒラギノ角ゴ Pro W3",
        "Hiragino Kaku Gothic Pro",
        "メイリオ",
        "Meiryo",
        "Osaka",
        "ＭＳ Ｐゴシック",
        "MS PGothic",
        "sans-serif",
      ],
    },
  },
  plugins: [],
};
