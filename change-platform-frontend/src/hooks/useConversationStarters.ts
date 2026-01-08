// react
import { useState } from 'react';

import useRoles from 'src/hooks/useRoles';

// auth
import { OrganizationViewerAccess } from 'src/auth/role-access-groups';

// types
import { CardStarterProps, Suggestion } from '@/app/(global)/insights-dashboard/chat/IntroMessage';

// static
import { ClientSpecificDataCards, ComingSoonCard, KnowledgeBaseCards } from 'src/_cmp_static';
import { VaChatAccessDimension } from 'src/redux/slices/cid';

const useConversationStarters = () => {
  const { roleProvidesAccess } = useRoles();
  const [clientCardsEnabled] = useState<boolean>(roleProvidesAccess(OrganizationViewerAccess));
  const tempClientDataCards = clientCardsEnabled ? ClientSpecificDataCards : [];
  const comingSoonCards = !clientCardsEnabled ? ComingSoonCard : [];
  const [suggestionList, setSuggestionList] = useState<Suggestion[]>([]);
  const [selectedCard, setSelectedCard] = useState<CardStarterProps | null>(null);
  const [keyword, setKeyword] = useState<string>('');
  const hasEnterpriseAccess = roleProvidesAccess(OrganizationViewerAccess);

  const handleClickCard = (card: CardStarterProps) => {
    setSelectedCard(null);
    setKeyword('');
    setSuggestionList([]);
    setTimeout(() => {
      setSelectedCard(card);
      if (card.suggestionList) {
        const suggestionsArray = card.suggestionList;
        const newListTest = hasEnterpriseAccess
          ? suggestionsArray // If `hasEnterPriseAccess` is true, use all suggestions
          : suggestionsArray.filter(
              (suggestion) => suggestion.accessDimension !== VaChatAccessDimension.ENTERPRISE // Safely access `enterprise.text` using optional chaining
            );

        // Set the new filtered list
        setSuggestionList(newListTest);

        // Handle the keyword based on the card
        if (card.keyword) {
          setKeyword(card.keyword);
        } else {
          setKeyword('');
        }
      }
    }, 0);
  };

  const handleClearSuggestionList = () => {
    setSuggestionList([]);
    setKeyword('');
  };

  const handleClearCard = () => {
    setSelectedCard(null);
  };

  // Use the entire list of cards, no need for randomization
  const [conversationStarters] = useState<CardStarterProps[]>([
    ...tempClientDataCards,
    ...KnowledgeBaseCards,
    ...comingSoonCards,
  ]);

  // Return the list of conversation starters
  return {
    suggestionList,
    handleClearSuggestionList,
    conversationStarters,
    handleClickCard,
    handleClearCard,
    selectedCard,
    keyword,
  };
};

export default useConversationStarters;
