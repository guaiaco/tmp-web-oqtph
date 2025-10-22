'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { databases, EVENTS_DATABASE_ID, FAVORITES_COLLECTION_ID, PUBLIC_EVENTS_COLLECTION_ID, getImageUrl } from '@/lib/appwrite';
import { Models, Query } from 'appwrite';
import Link from 'next/link';

type Event = Models.Document & {
  title: string;
  description: string;
  date: string;
  place: string;
  image_uid?: string;
  pricing?: string;
};

type Favorite = Models.Document & {
  publicEvents: any[];
  user_id: string;
  event?: Event;
};

export default function FavoritesPage() {
  const { user } = useAuth();
  
  // Fetch user's favorite events
  const [removingFavorite, setRemovingFavorite] = useState<string | null>(null);
  const { data: favorites = [], isLoading, error, refetch } = useQuery<Favorite[]>({
    queryKey: ['favorites', user?.$id],
    queryFn: async () => {
      if (!user) return [];
      
      try {
        // First, get the favorite documents with the publicEvents relationship
        const response = await databases.listDocuments(
          EVENTS_DATABASE_ID,
          FAVORITES_COLLECTION_ID,
          [
            Query.equal('user_id', user.$id),
            // Explicitly include the publicEvents relationship data
            Query.select(['*', 'publicEvents.*'])
          ]
        );
        
        console.log('Favorites response:', JSON.stringify(response, null, 2));
        
        // Process the favorites with their events
        const favoritesWithEvents = response.documents.flatMap((fav: any) => {
          if (!fav.publicEvents || !Array.isArray(fav.publicEvents) || fav.publicEvents.length === 0) {
            console.warn('Favorite has no associated events:', fav.$id);
            return [];
          }
          
          return fav.publicEvents.map((event: any) => ({
            ...fav,
            event: {
              ...event,
              // Ensure we have the correct ID for the event
              $id: event.$id || '',
              title: event.title || 'Untitled Event',
              description: event.description || '',
              date: event.date || '',
              place: event.place || 'Location not specified',
              image_uid: event.image_uid,
              pricing: event.pricing || ''
            }
          }));
        });
        
        return favoritesWithEvents;
      } catch (err) {
        console.error('Error fetching favorites:', err);
        throw err;
      }
    },
    enabled: !!user,
  });

  const handleRemoveFavorite = async (favoriteId: string, eventId: string) => {
    try {
      setRemovingFavorite(eventId);
      
      // First, get the current favorite document with publicEvents relationship
      const favoriteDoc = await databases.getDocument(
        EVENTS_DATABASE_ID,
        FAVORITES_COLLECTION_ID,
        favoriteId,
        [Query.select(['*', 'publicEvents.*'])]
      );

      // Ensure publicEvents exists and is an array
      const currentEvents = Array.isArray(favoriteDoc.publicEvents) 
        ? favoriteDoc.publicEvents 
        : [];

      // Filter out the event to be removed
      const updatedEvents = currentEvents.filter(
        (event: any) => event?.$id !== eventId
      );

      // Always update the document with the remaining events
      await databases.updateDocument(
        EVENTS_DATABASE_ID,
        FAVORITES_COLLECTION_ID,
        favoriteId,
        {
          publicEvents: updatedEvents
        }
      );
      
      // Refresh the favorites list
      await refetch();
    } catch (error) {
      console.error('Error removing from favorites:', error);
    } finally {
      setRemovingFavorite(null);
    }
  };

  // Handle loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">My Favorites</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-lg shadow overflow-hidden animate-pulse">
                <div className="h-48 bg-gray-200"></div>
                <div className="p-4">
                  <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Handle error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">My Favorites</h1>
          <div className="bg-red-50 border-l-4 border-red-500 p-4">
            <p className="text-red-700">Error loading favorites. Please try again later.</p>
            <button 
              onClick={() => refetch()} 
              className="mt-2 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Handle not logged in state
  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">My Favorites</h1>
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-gray-600 mb-4">Please log in to view your favorite events</p>
            <Link 
              href="/login" 
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
            >
              Log In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Handle no favorites
  if (!favorites || favorites.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">My Favorites</h1>
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-gray-600">You haven't added any events to your favorites yet.</p>
            <Link 
              href="/explore" 
              className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
            >
              Explore Events
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">My Favorites</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map((favorite) => (
            favorite.event && (
              <div key={`${favorite.$id}-${favorite.event.$id}`} className="bg-white rounded-lg shadow overflow-hidden">
                {favorite.event.image_uid && (
                  <div className="h-48 overflow-hidden">
                    <img 
                      src={getImageUrl(favorite.event.image_uid)} 
                      alt={favorite.event.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = '/placeholder-event.jpg';
                      }}
                    />
                  </div>
                )}
                <div className="p-4">
                  <div className="flex justify-between items-start">
                    <h3 className="text-lg font-medium text-gray-900">{favorite.event.title}</h3>
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!removingFavorite) {
                            handleRemoveFavorite(favorite.$id, favorite.event?.$id || '');
                          }
                        }}
                        className={`text-red-500 hover:text-red-700 cursor-pointer ${
                          removingFavorite === favorite.event?.$id ? 'opacity-50' : ''
                        }`}
                        title="Remove from favorites"
                        disabled={!!removingFavorite}
                      >
                        <svg
                          className={`h-5 w-5 transition-transform ${
                            removingFavorite === favorite.event?.$id ? 'animate-pulse' : ''
                          }`}
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </button>
                      {removingFavorite === favorite.event?.$id && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-gray-500 line-clamp-3">
                    {favorite.event.description}
                  </p>
                  <div className="mt-4 flex items-center text-sm text-gray-500">
                    <svg
                      className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        fillRule="evenodd"
                        d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {favorite.event.date || 'Date not specified'}
                  </div>
                  <div className="mt-2 flex items-center text-sm text-gray-500">
                    <svg
                      className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        fillRule="evenodd"
                        d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {favorite.event.place || 'Location not specified'}
                  </div>
                </div>
                <div className="px-4 py-4 bg-gray-50 text-right">
                  <Link
                    href={`/events/${favorite.event.$id}`}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            )
          ))}
        </div>
      </div>
    </div>
  );
}
