import type { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  EVENT_ID,
  firstName,
  MENU_VERSION,
  normText,
  OFFICIAL_SEED,
  slugifyDish,
  tagKey,
} from '../constants/menuSeed';
import type {
  DietaryOption,
  Dish,
  Guest,
  Poll,
  ReactionValue,
  RsvpStatus,
  Section,
} from '../types';
import { db, handleFirestoreError, OperationType } from './firebase';

export const isAdminUser = (user: User | null): boolean =>
  Boolean(user?.emailVerified && user.email === ADMIN_EMAIL);

export async function toggleBringDish(dish: Dish, user: User): Promise<boolean> {
  const path = `dishes/${dish.id}`;
  const isMine = Boolean(dish.bringers?.[user.uid]);
  const display = firstName(user.displayName).slice(0, 40);
  try {
    await updateDoc(doc(db, 'dishes', dish.id), {
      [`bringers.${user.uid}`]: isMine ? deleteField() : display,
      updatedAt: serverTimestamp(),
    });
    return !isMine;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleReaction(
  dish: Dish,
  user: User,
  reaction: ReactionValue
): Promise<void> {
  const path = `dishes/${dish.id}`;
  const same = dish.reactions?.[user.uid] === reaction;
  try {
    await updateDoc(doc(db, 'dishes', dish.id), {
      [`reactions.${user.uid}`]: same ? deleteField() : reaction,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function addDishNote(
  dish: Dish,
  user: User,
  rawText: string
): Promise<void> {
  const text = rawText.trim().slice(0, 240);
  if (!text) return;
  const path = `dishes/${dish.id}`;
  const noteId = `${Date.now().toString(36)}_${user.uid.slice(0, 6)}`;
  const name = (user.displayName || 'Ospite').trim().slice(0, 60);
  try {
    await updateDoc(doc(db, 'dishes', dish.id), {
      [`notes.${noteId}`]: {
        uid: user.uid,
        name,
        text,
        ts: Date.now(),
      },
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteDishNote(dish: Dish, noteId: string): Promise<void> {
  const path = `dishes/${dish.id}`;
  try {
    await updateDoc(doc(db, 'dishes', dish.id), {
      [`notes.${noteId}`]: deleteField(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createDish(
  user: User,
  input: {
    name: string;
    section: Section;
    quantity: string;
    dietary: DietaryOption;
    bringItMyself: boolean;
  }
): Promise<void> {
  const path = 'dishes';
  const name = input.name.trim().slice(0, 80);
  if (!name) return;
  const quantity = input.quantity.trim().slice(0, 60);
  const bringers: Record<string, string> = input.bringItMyself
    ? { [user.uid]: firstName(user.displayName).slice(0, 40) }
    : {};

  try {
    await addDoc(collection(db, 'dishes'), {
      eventId: EVENT_ID,
      name,
      section: input.section,
      order: Date.now(),
      quantity,
      dietary: input.dietary,
      bringers,
      reactions: {},
      notes: {},
      createdBy: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateDishDetails(
  dishId: string,
  input: {
    name: string;
    section: Section;
    quantity: string;
    dietary: DietaryOption;
  }
): Promise<void> {
  const path = `dishes/${dishId}`;
  const name = input.name.trim().slice(0, 80);
  if (!name) return;
  const quantity = input.quantity.trim().slice(0, 60);
  try {
    await updateDoc(doc(db, 'dishes', dishId), {
      name,
      section: input.section,
      quantity,
      dietary: input.dietary,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeDish(dishId: string): Promise<void> {
  const path = `dishes/${dishId}`;
  try {
    await deleteDoc(doc(db, 'dishes', dishId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function syncOfficialMenu(
  user: User,
  existingDishes: Dish[]
): Promise<{ created: number; updated: number }> {
  const path = 'dishes';
  const admin = isAdminUser(user);
  let created = 0;
  let updated = 0;

  try {
    const batch = writeBatch(db);
    OFFICIAL_SEED.forEach((spec, idx) => {
      const seedId = `seed-${slugifyDish(spec.name)}`;
      const existing = existingDishes.find(
        (d) => d.id === seedId || normText(d.name) === normText(spec.name)
      );

      if (existing) {
        if (existing.createdBy === user.uid || admin) {
          const patch: Record<string, unknown> = {
            name: spec.name.slice(0, 80),
            section: spec.section,
            order: idx,
            quantity: (existing.quantity || spec.quantity || '').slice(0, 60),
            dietary: existing.dietary || spec.dietary || '',
            updatedAt: serverTimestamp(),
          };
          if (spec.tag) {
            patch[`bringers.${tagKey(spec.tag)}`] = spec.tag;
          }
          batch.update(doc(db, 'dishes', existing.id), patch);
          updated += 1;
        }
      } else {
        const bringers: Record<string, string> = spec.tag
          ? { [tagKey(spec.tag)]: spec.tag }
          : {};
        batch.set(doc(db, 'dishes', seedId), {
          eventId: EVENT_ID,
          name: spec.name.slice(0, 80),
          section: spec.section,
          order: idx,
          quantity: (spec.quantity || '').slice(0, 60),
          dietary: spec.dietary || '',
          bringers,
          reactions: {},
          notes: {},
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        created += 1;
      }
    });

    batch.set(doc(db, 'meta', 'menu'), {
      version: MENU_VERSION,
      updatedBy: user.uid,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
    return { created, updated };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createPoll(
  user: User,
  question: string,
  rawOptions: string[]
): Promise<void> {
  const path = 'polls';
  const cleanQuestion = question.trim().slice(0, 140);
  const options = rawOptions
    .map((o) => o.trim().slice(0, 100))
    .filter(Boolean)
    .slice(0, 10);

  if (!cleanQuestion || options.length < 2) return;

  try {
    await addDoc(collection(db, 'polls'), {
      eventId: EVENT_ID,
      question: cleanQuestion,
      options,
      votes: {},
      closed: false,
      createdBy: user.uid,
      createdByName: (user.displayName || 'Ospite').trim().slice(0, 60),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function votePoll(
  poll: Poll,
  user: User,
  optionIndex: number
): Promise<void> {
  if (poll.closed) return;
  const path = `polls/${poll.id}`;
  const alreadyVotedSame = poll.votes?.[user.uid] === optionIndex;
  try {
    await updateDoc(doc(db, 'polls', poll.id), {
      [`votes.${user.uid}`]: alreadyVotedSame ? deleteField() : optionIndex,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleClosePoll(poll: Poll): Promise<void> {
  const path = `polls/${poll.id}`;
  try {
    await updateDoc(doc(db, 'polls', poll.id), {
      closed: !poll.closed,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removePoll(pollId: string): Promise<void> {
  const path = `polls/${pollId}`;
  try {
    await deleteDoc(doc(db, 'polls', pollId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveGuestRsvp(
  user: User,
  existingGuest: Guest | undefined,
  input: {
    displayName: string;
    rsvp: RsvpStatus;
    partySize: number;
    dietaryNotes: string;
    bringingSlippers: boolean;
  }
): Promise<void> {
  const path = `guests/${user.uid}`;
  const cleanName = (input.displayName.trim() || user.displayName || 'Ospite').slice(0, 60);
  const cleanPhoto = (user.photoURL || '').slice(0, 500);
  const partySize = Math.max(1, Math.min(6, Math.round(input.partySize || 1)));
  const dietaryNotes = input.dietaryNotes.trim().slice(0, 160);

  try {
    if (existingGuest) {
      await updateDoc(doc(db, 'guests', user.uid), {
        displayName: cleanName,
        photoURL: cleanPhoto,
        rsvp: input.rsvp,
        partySize,
        dietaryNotes,
        bringingSlippers: input.bringingSlippers,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'guests', user.uid), {
        eventId: EVENT_ID,
        uid: user.uid,
        displayName: cleanName,
        photoURL: cleanPhoto,
        rsvp: input.rsvp,
        partySize,
        dietaryNotes,
        bringingSlippers: input.bringingSlippers,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, existingGuest ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}
