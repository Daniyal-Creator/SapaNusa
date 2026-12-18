"use client";

import { Camera, Smile, Trash2 } from "lucide-react";
import { useRef, useState, useTransition, type ChangeEvent } from "react";
import {
  deleteProfilePhoto,
  saveAvatarExpression,
  uploadProfilePhoto,
} from "@/app/(app)/profil/actions";
import type { NusaOutfit } from "@/components/nusa/rigs";
import { IconButton } from "@/components/ui/button";
import { Toast } from "@/components/ui/toast";
import { useToast } from "@/hooks/use-toast";
import {
  findExpressionAvatarSrc,
  hasExpressionAvatars,
  type NusaExpression,
  type ProfilePicture,
} from "@/lib/nusa-avatar";
import { loadImage } from "@/lib/profile-photo-image";
import { UI_TEXT } from "@/lib/ui-text";
import {
  PHOTO_FIELD,
  PROFILE_PHOTO_TYPES,
  sourcePhotoSchema,
} from "@/lib/validators/profile-photo";
import { ExpressionAvatarDialog } from "./expression-avatar-dialog";
import { PhotoCropDialog } from "./photo-crop-dialog";
import { ProfileAvatar } from "./profile-avatar";

const text = UI_TEXT.profile.photo;
// Tanda ! karena IconButton sudah membawa size-13 dan border tebal; tombol kecil agar tidak menutupi wajah avatar.
const SMALL_ACTION_CLASSES = "size-7! border-2! bg-page";

type ProfilePhotoEditorProps = {
  outfit: NusaOutfit;
  picture: ProfilePicture;
  name: string;
};

/** Avatar di banner Profil dengan tombol pilih Avatar Ekspresi, ganti, dan hapus Foto Profil. Server action memanggil revalidatePath, jadi gambar baru tiba bersama jawabannya. */
export function ProfilePhotoEditor({
  outfit,
  picture,
  name,
}: ProfilePhotoEditorProps) {
  const [cropImage, setCropImage] = useState<HTMLImageElement | null>(null);
  const [isPickingExpression, setIsPickingExpression] = useState(false);
  const [isRemoving, startRemoving] = useTransition();
  const fileInput = useRef<HTMLInputElement>(null);
  const { message, showToast } = useToast();

  async function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Nilai dikosongkan agar memilih file yang sama lagi tetap memicu onChange.
    event.target.value = "";
    if (!file) return;
    if (!sourcePhotoSchema.safeParse(file).success) {
      showToast(text.invalidFile);
      return;
    }
    const url = URL.createObjectURL(file);
    try {
      setCropImage(await loadImage(url));
    } catch {
      URL.revokeObjectURL(url);
      showToast(text.unreadableFile);
    }
  }

  function closeCrop() {
    if (cropImage) URL.revokeObjectURL(cropImage.src);
    setCropImage(null);
  }

  async function save(photo: Blob) {
    const formData = new FormData();
    formData.append(PHOTO_FIELD, photo);
    const { ok } = await uploadProfilePhoto(formData);
    if (!ok) return false;
    closeCrop();
    showToast(text.saved);
    return true;
  }

  async function saveExpression(expression: NusaExpression) {
    const { ok } = await saveAvatarExpression(expression);
    if (!ok) return false;
    setIsPickingExpression(false);
    showToast(text.expressionSaved);
    return true;
  }

  function remove() {
    startRemoving(async () => {
      const { ok } = await deleteProfilePhoto();
      showToast(ok ? text.removed : text.removeFailed);
    });
  }

  // Busana bisa diganti di halaman ini tanpa memuat ulang, jadi gambar ekspresi dihitung dari busana terkini.
  const pictureUrl = picture.expression
    ? findExpressionAvatarSrc(outfit, picture.expression)
    : picture.url;

  return (
    <div className="relative shrink-0">
      <ProfileAvatar outfit={outfit} photoUrl={pictureUrl} name={name} />
      <div className="absolute -right-2 -bottom-1 flex gap-1">
        {pictureUrl && (
          <IconButton
            label={text.remove}
            className={SMALL_ACTION_CLASSES}
            onClick={remove}
            disabled={isRemoving}
          >
            <Trash2 className="size-3.5" />
          </IconButton>
        )}
        {hasExpressionAvatars(outfit) && (
          <IconButton
            label={text.chooseExpression}
            className={SMALL_ACTION_CLASSES}
            onClick={() => setIsPickingExpression(true)}
          >
            <Smile className="size-3.5" />
          </IconButton>
        )}
        <IconButton
          label={text.change}
          className={SMALL_ACTION_CLASSES}
          onClick={() => fileInput.current?.click()}
        >
          <Camera className="size-3.5" />
        </IconButton>
      </div>
      <input
        ref={fileInput}
        type="file"
        accept={PROFILE_PHOTO_TYPES.join(",")}
        aria-hidden="true"
        className="sr-only"
        tabIndex={-1}
        onChange={chooseFile}
      />
      <PhotoCropDialog image={cropImage} onCancel={closeCrop} onSave={save} />
      <ExpressionAvatarDialog
        open={isPickingExpression}
        outfit={outfit}
        currentExpression={picture.expression}
        onCancel={() => setIsPickingExpression(false)}
        onSave={saveExpression}
      />
      <Toast message={message} />
    </div>
  );
}
