// Reexport your entry components here

import "./styles/fonts.css"

import KBase from "./components/KBase.svelte";
import GrowableElement from "./components/GrowableElement.svelte";
import Button from "./components/Button.svelte";
import ResizableText from "./components/ResizableText.svelte";
import RichText from "./components/RichText.svelte";

import { Koppelia } from "./scripts/koppelia.js";
import { Console } from "./scripts/console.js";
import { Message } from "./scripts/message.js";
import { Device } from "./scripts/device.js";
import { DeviceError, MicLimitError } from "./scripts/errors.js";
import { Play } from "./scripts/play.js";
import { Resident } from "./scripts/resident.js";
import { Song } from "./scripts/song.js";
import type { MicConfig, MicEffect, ReleasePacket, SwingPacket, ThrowPacket } from "./scripts/device.js";
import { Vision, VisionError, VisionRequest } from "./scripts/vision.js";
import type { PoseData, RecordingOptions, VisionCameraState, VisionModuleHandle, VisionStatus } from "./scripts/vision.js";
import type { ParticipantResult } from "./scripts/telemetry.js";
import { ParticipantRegistry, residentKey } from "./scripts/participants.js";
import type { Participant, ParticipantEntry } from "./scripts/participants.js";
import { AutonomousRequest } from "./scripts/autonomous.js";
import type { AutoModeContext, AssistantPurpose, AssistantRequest, SpeechResult } from "./scripts/autonomous.js";
import { LocaleRequest, DEFAULT_LOCALES } from "./scripts/locale.js";
import type { LocaleRuntime } from "./scripts/locale.js";

import { updateRoute, routeType } from './stores/routeStore.js';
import { audioManager, AudioManager  } from './stores/audioManager.js';



export { KBase, GrowableElement, Button, ResizableText, RichText }   // Compoenents

export { updateRoute, routeType, Koppelia, Console, Message, Device, Play, Song, audioManager, Resident, AudioManager, DeviceError, MicLimitError, ParticipantRegistry, residentKey, AutonomousRequest, Vision, VisionError, VisionRequest, LocaleRequest, DEFAULT_LOCALES};    //  libraries and store
export { voiceLines, gameAudioPath } from './scripts/voice.js';
export type { SpeechOptions, VoiceLines } from './scripts/voice.js';
export type { MicConfig, MicEffect, ParticipantResult, Participant, ParticipantEntry, AutoModeContext, AssistantPurpose, AssistantRequest, SpeechResult, ReleasePacket, SwingPacket, ThrowPacket, PoseData, RecordingOptions, VisionCameraState, VisionModuleHandle, VisionStatus, LocaleRuntime };
