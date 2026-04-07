export const timeAgo = (dateString) => {
  if (!dateString) return '';
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  const date = new Date(dateString);
  const now = new Date();
  
  if (Number.isNaN(date.getTime())) return '';

  const daysDifference = Math.round((date - now) / (1000 * 60 * 60 * 24));
  
  if (Math.abs(daysDifference) < 1) {
    const hoursDifference = Math.round((date - now) / (1000 * 60 * 60));
    if (Math.abs(hoursDifference) < 1) {
       const minutes = Math.round((date - now) / (1000 * 60));
       return rtf.format(minutes, 'minute');
    }
    return rtf.format(hoursDifference, 'hour');
  }
  return rtf.format(daysDifference, 'day');
};

export const calculatePollStats = (options, currentUserId) => {
  if (!options || !Array.isArray(options)) {
    return { options: [], totalVotes: 0, anyVoted: false };
  }

  const totalVotes = options.reduce((acc, current) => acc + (current.votes?.length || 0), 0);
  const anyVoted = currentUserId ? options.some(o => o.votes?.includes(currentUserId)) : false;

  const processedOptions = options.map(opt => {
    const votesCount = opt.votes?.length || 0;
    const percentage = totalVotes > 0 ? Math.round((votesCount / totalVotes) * 100) : 0;
    const hasVoted = currentUserId ? opt.votes?.includes(currentUserId) : false;
    
    return {
      ...opt,
      votesCount,
      percentage,
      hasVoted
    };
  });

  return {
    options: processedOptions,
    totalVotes,
    anyVoted
  };
};
