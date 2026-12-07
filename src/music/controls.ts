import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  type ButtonInteraction,
} from 'discord.js';
import { getQueue } from './manager';

export const TOGGLE_ID = 'music:toggle';
export const SKIP_ID = 'music:skip';

export function isControlId(customId: string): boolean {
  return customId === TOGGLE_ID || customId === SKIP_ID;
}

/** Pause/play + skip buttons for a "now playing" message. */
export function controlRow(paused = false): ActionRowBuilder<ButtonBuilder> {
  return new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(TOGGLE_ID)
      .setLabel(paused ? 'Play' : 'Pause')
      .setEmoji(paused ? '▶️' : '⏸️')
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(SKIP_ID)
      .setLabel('Skip')
      .setEmoji('⏭️')
      .setStyle(ButtonStyle.Secondary),
  );
}

export async function handleControl(interaction: ButtonInteraction): Promise<void> {
  const queue = interaction.guildId ? getQueue(interaction.guildId) : undefined;
  if (!queue || !queue.current) {
    // Nothing left to control: strip the now-useless buttons.
    await interaction.update({ components: [] });
    return;
  }

  if (interaction.customId === SKIP_ID) {
    const skipped = queue.current.title;
    queue.skip();
    await interaction.update({ components: [] });
    await interaction.followUp({
      content: `⏭️ **${skipped}** skipped by ${interaction.user.username}.`,
    });
    return;
  }

  const wasPaused = queue.isPaused;
  if (wasPaused) queue.resume();
  else queue.pause();
  await interaction.update({ components: [controlRow(!wasPaused)] });
}
