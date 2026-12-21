<!-- written: Claude (an AI), from the OCR H446 specification -->

# Input, output and storage

## Choosing devices
You do not need to know how devices work inside. You do need to **recommend suitable devices for a situation and justify the choice**. Think about the user, the environment, cost, speed, capacity and portability. Examples: a barcode scanner for stock checks, a microphone for dictation, a touchscreen for a self-service kiosk, a braille display or voice output for a visually impaired user.

## Storage types
| Type | How it works | Strengths | Weaknesses |
|---|---|---|---|
| **Magnetic** (hard disk, tape) | Magnetised patches on a spinning platter or tape | Cheap per GB, high capacity, tape good for backups | Slower, moving parts can fail, affected by shocks and magnets |
| **Flash** (SSD, USB stick, SD card) | Electronic memory cells, no moving parts | Fast, silent, durable, low power | More costly per GB, cells wear out after many writes |
| **Optical** (CD, DVD, Blu-ray) | A laser reads pits and lands on a disc | Cheap, light to post, good for distributing media | Low capacity, slow, scratches |

## RAM and ROM
- **RAM** is volatile (loses data without power). It holds the programs and data currently in use. More RAM means more can run at once before the system has to use virtual storage.
- **ROM** is non-volatile. It holds start-up instructions (the boot program), and in embedded systems the fixed program such as a washing machine's controller.

## Virtual storage
Storage that appears local but is physically somewhere else on a network, for example cloud storage.
- **Benefits:** access from any device, large capacity, automatic backup, easy sharing, no need to buy your own hardware.
- **Drawbacks:** needs an internet connection, depends on the provider's security and reliability, speed depends on bandwidth, and there may be an ongoing cost.

Do not confuse this with *virtual memory* (see Systems software), which is disk space used as an extension of RAM.
