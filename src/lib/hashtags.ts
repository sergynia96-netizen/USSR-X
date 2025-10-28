// Hashtag utilities

export function extractHashtags(text: string): string[] {
  const hashtagRegex = /#[а-яА-ЯёЁa-zA-Z0-9_]+/g;
  const matches = text.match(hashtagRegex);
  return matches ? matches.map(tag => tag.toLowerCase()) : [];
}

export function linkifyHashtags(text: string): string {
  const hashtagRegex = /#([а-яА-ЯёЁa-zA-Z0-9_]+)/g;
  return text.replace(hashtagRegex, '<a href="/hashtag/$1" class="text-red-500 hover:text-red-400 font-semibold">#$1</a>');
}

export function linkifyMentions(text: string): string {
  const mentionRegex = /@([a-zA-Z0-9_]+)/g;
  return text.replace(mentionRegex, '<a href="/profile/$1" class="text-teal-500 hover:text-teal-400 font-semibold">@$1</a>');
}

export function linkifyUrls(text: string): string {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  return text.replace(urlRegex, '<a href="$1" target="_blank" rel="noopener noreferrer" class="text-blue-500 hover:text-blue-400 underline">$1</a>');
}

export function linkifyText(text: string): string {
  let processed = text;
  processed = linkifyUrls(processed);
  processed = linkifyHashtags(processed);
  processed = linkifyMentions(processed);
  return processed;
}

// Extract link preview from text
export function extractUrlForPreview(text: string): string | null {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const match = text.match(urlRegex);
  return match ? match[0] : null;
}
