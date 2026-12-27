import {
  BOOK_SIZE,
  CHEST_CENTER_X,
  STACK_TILT,
  STACK_TOP,
  type LessonPosture,
} from "@/lib/saving-scene/lesson-script";
import {
  fillAndOutline,
  paintAt,
  paintSparkles,
  PROP_COLORS,
} from "./prop-painting";
import type { SceneProps } from "./scene-props";

type BookColors = { cover: string; trim: string };

const TEAL_BOOK: BookColors = { cover: "#1f7c74", trim: "#fcd27a" };
// Buku di bawah buku teratas, dari atas ke bawah.
const STACKED_BOOKS = [
  { shiftX: 8, cover: "#b65a34", trim: "#fcd27a" },
  { shiftX: -6, cover: "#fdb12c", trim: "#a95f11" },
  { shiftX: 10, cover: "#5e6b3a", trim: "#fcd27a" },
  { shiftX: -2, cover: "#7a3c6b", trim: "#ebb987" },
] as const;
const STACK_STEP = 45;

const CHEST_BACK = { y: 690, width: 300, height: 150 };
const CHEST_FRONT = { y: 796, width: 300, height: 200 };
const CHEST_BUMP_PX = 9;
const REFILL_DROP = 90;

const COVER_BOARD = 9;
const EMBLEM_PATH = "M0-34 26 0 0 34-26 0Z";
const DEGREES_TO_RADIANS = Math.PI / 180;

/** Buku sebagai balok: sisi halamannya menghadap depan, sampulnya makin terlihat saat ditegakkan. */
function paintBook(
  context: CanvasRenderingContext2D,
  tilt: number,
  { cover, trim }: BookColors,
) {
  const angle = tilt * DEGREES_TO_RADIANS;
  const { width } = BOOK_SIZE;
  const coverHeight = BOOK_SIZE.height * Math.sin(angle);
  const edgeHeight = BOOK_SIZE.thickness * Math.cos(angle);
  const left = -width / 2;
  const top = -(coverHeight + edgeHeight) / 2;
  const edgeTop = top + coverHeight;

  const block = new Path2D();
  block.roundRect(left, top, width, coverHeight + edgeHeight, 9);
  fillAndOutline(context, block, cover);

  const board = Math.min(COVER_BOARD, edgeHeight / 4);
  context.fillStyle = PROP_COLORS.paper;
  context.fillRect(
    left + 12,
    edgeTop + board,
    width - 16,
    edgeHeight - board * 2,
  );
  context.fillStyle = PROP_COLORS.paperShade;
  context.fillRect(left + 12, edgeTop + edgeHeight / 2, width - 16, 3);

  paintCoverArt(context, { left, top, width, height: coverHeight }, trim);
  context.strokeStyle = PROP_COLORS.outline;
  context.lineWidth = 4;
  context.beginPath();
  context.moveTo(left, edgeTop);
  context.lineTo(left + width, edgeTop);
  context.stroke();
}

type CoverArea = { left: number; top: number; width: number; height: number };

// Hiasan sampul ikut memipih bersama sampulnya saat buku direbahkan.
function paintCoverArt(
  context: CanvasRenderingContext2D,
  { left, top, width, height }: CoverArea,
  trim: string,
) {
  const flattening = height / BOOK_SIZE.height;
  context.save();
  context.translate(left + width / 2, top + height / 2);
  context.scale(1, flattening);
  context.fillStyle = "rgb(0 0 0 / 0.18)";
  context.fillRect(-width / 2 + 3, -BOOK_SIZE.height / 2 + 3, 20, 170);
  context.strokeStyle = trim;
  context.lineWidth = 5;
  context.strokeRect(-width / 2 + 34, -BOOK_SIZE.height / 2 + 16, 116, 144);
  context.fillStyle = trim;
  context.translate(10, 0);
  context.fill(new Path2D(EMBLEM_PATH));
  context.restore();
}

function paintStack(context: CanvasRenderingContext2D) {
  const books = STACKED_BOOKS.map((book, index) => ({
    ...book,
    y: STACK_TOP.y + STACK_STEP * (index + 1),
  }));
  for (const { shiftX, y, ...colors } of books.reverse()) {
    paintAt(context, { x: STACK_TOP.x + shiftX, y }, () =>
      paintBook(context, STACK_TILT, colors),
    );
  }
}

function paintRefill(
  context: CanvasRenderingContext2D,
  { refill }: LessonPosture,
) {
  const y = STACK_TOP.y - REFILL_DROP * (1 - refill);
  paintAt(context, { x: STACK_TOP.x, y, alpha: refill }, () =>
    paintBook(context, STACK_TILT, TEAL_BOOK),
  );
}

export const LESSON_PROPS: SceneProps<LessonPosture> = {
  imageNames: () => ["chest-back", "chest-front"],
  isArmAlwaysInFront: false,
  paintBehindArms(context, { chestBump }, images) {
    paintStack(context);
    context.drawImage(
      images["chest-back"],
      CHEST_CENTER_X - CHEST_BACK.width / 2,
      CHEST_BACK.y + chestBump * CHEST_BUMP_PX,
      CHEST_BACK.width,
      CHEST_BACK.height,
    );
  },
  paintInHands(context, posture, images) {
    paintRefill(context, posture);
    paintAt(
      context,
      { x: posture.bookX, y: posture.bookY, turn: posture.bookTurn },
      () => paintBook(context, posture.bookTilt, TEAL_BOOK),
    );
    context.drawImage(
      images["chest-front"],
      CHEST_CENTER_X - CHEST_FRONT.width / 2,
      CHEST_FRONT.y + posture.chestBump * CHEST_BUMP_PX,
      CHEST_FRONT.width,
      CHEST_FRONT.height,
    );
    paintSparkles(context, { x: CHEST_CENTER_X, y: 770 }, posture.sparkle);
  },
};
