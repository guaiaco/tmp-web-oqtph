'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { databases, EVENTS_DATABASE_ID, PUBLIC_EVENTS_COLLECTION_ID, FAVORITES_COLLECTION_ID, getImageUrl } from '@/lib/appwrite';
import { Models, Query, ID } from 'appwrite';

type Event = Models.Document & {
  title: string;
  description: string;
  date: string;
  place: string;
  image_uid: string;
  pricing: string;
};

export default function ExplorePage() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const queryClient = useQueryClient();
  
  // Check if an event is in favorites
  const { data: userFavorites = [], isFetching: isFetchingFavorites } = useQuery({
    queryKey: ['userFavorites', user?.$id],
    queryFn: async () => {
      if (!user) return [];
      const response = await databases.listDocuments(
        EVENTS_DATABASE_ID,
        FAVORITES_COLLECTION_ID,
        [
          Query.equal('user_id', user.$id),
          Query.select(['*', 'publicEvents.*'])
        ]
      );
      return response.documents;
    },
    enabled: !!user,
  });
  
  // Add to favorites mutation
  const addToFavorites = useMutation({
    mutationFn: async (eventId: string) => {
      if (!user) throw new Error('User not logged in');
      
      // Check if user already has a favorites document
      const existingFavorites = await databases.listDocuments(
        EVENTS_DATABASE_ID,
        FAVORITES_COLLECTION_ID,
        [
          Query.equal('user_id', user.$id),
          Query.select(['*', 'publicEvents.*']) // Make sure to select the relationship
        ]
      );
      
      // Get the event details
      const event = await databases.getDocument(
        EVENTS_DATABASE_ID,
        PUBLIC_EVENTS_COLLECTION_ID,
        eventId
      );
      
      if (existingFavorites.documents.length > 0) {
        // Update existing favorites
        const favoriteDoc = existingFavorites.documents[0];
        let currentEvents = [];
        
        // Handle both array of objects and array of references
        if (Array.isArray(favoriteDoc.publicEvents)) {
          // If it's an array of objects, map to their IDs
          currentEvents = favoriteDoc.publicEvents.map((e: any) => 
            typeof e === 'object' ? e.$id : e
          );
        }
        
        // Check if event is already in favorites
        if (currentEvents.includes(eventId)) {
          // If already in favorites, remove it (toggle off)
          const updatedEvents = currentEvents.filter((id: string) => id !== eventId);
          return await databases.updateDocument(
            EVENTS_DATABASE_ID,
            FAVORITES_COLLECTION_ID,
            favoriteDoc.$id,
            {
              publicEvents: updatedEvents
            }
          );
        } else {
          // Add to favorites
          return await databases.updateDocument(
            EVENTS_DATABASE_ID,
            FAVORITES_COLLECTION_ID,
            favoriteDoc.$id,
            {
              publicEvents: [...currentEvents, eventId]
            }
          );
        }
      } else {
        // Create new favorites document with the event ID
        return await databases.createDocument(
          EVENTS_DATABASE_ID,
          FAVORITES_COLLECTION_ID,
          ID.unique(),
          {
            user_id: user.$id,
            publicEvents: [eventId] // Store just the ID
          }
        );
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userFavorites'] });
    },
  });
  
  // Check if an event is in favorites
  const isEventInFavorites = (eventId: string): boolean => {
    if (!userFavorites || !userFavorites.length) return false;
    const favoriteDoc = userFavorites[0];
    const events = favoriteDoc.publicEvents || [];
    return Array.isArray(events) && events.some((event: any) => event?.$id === eventId);
  };
  
  // Fetch events from Appwrite
  const { data: events = [], isLoading, error } = useQuery<Event[]>({
    queryKey: ['events'],
    queryFn: async () => {
      try {
        console.log('Fetching events from database:', EVENTS_DATABASE_ID, 'collection:', PUBLIC_EVENTS_COLLECTION_ID);
        const response = await databases.listDocuments(
          EVENTS_DATABASE_ID,
          PUBLIC_EVENTS_COLLECTION_ID
        );
        console.log('Events fetched successfully:', response);
        // Log the first event to check its structure
        if (response.documents.length > 0) {
          console.log('First event structure:', response.documents[0]);
        }
        return response.documents as unknown as Event[];
      } catch (err) {
        console.error('Error fetching events:', err);
        throw new Error('Failed to load events. Please check your connection and try again.');
      }
    },
    retry: 2,
    refetchOnWindowFocus: false
  });

  // Filter events based on search query
  const filteredEvents = events.filter(event => {
    // Log the image URL for debugging
    if (event.image_uid) {
      const imageUrl = getImageUrl(event.image_uid);
      console.log('Image URL for event:', event.title, imageUrl);
    } else {
      console.log('No image_uid for event:', event.title);
    }
    
    return event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.place.toLowerCase().includes(searchQuery.toLowerCase());
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border-l-4 border-red-400 p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg
              className="h-5 w-5 text-red-400"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div className="ml-3">
            <p className="text-sm text-red-700">
              Error loading events. Please try again later.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Explore Events</h1>
        <div className="w-full sm:w-96">
          <input
            type="text"
            placeholder="Search events..."
            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {filteredEvents.length === 0 ? (
        <div className="text-center py-12">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1}
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No events found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchQuery 
              ? 'Try adjusting your search or filter to find what you\'re looking for.'
              : 'There are currently no events available. Check back later!'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredEvents.map((event) => (
            <div
              key={event.$id}
              className="bg-white overflow-hidden shadow rounded-lg divide-y divide-gray-200 hover:shadow-lg transition-shadow duration-300"
            >
              <div className="group relative">
                <div className="aspect-h-1 aspect-w-1 w-full overflow-hidden rounded-md bg-gray-200 lg:aspect-none lg:h-80">
                  <img
                    src={event.image_uid ? getImageUrl(event.image_uid) : '/placeholder-event.jpg'}
                    alt={event.title}
                    className="h-full w-full object-cover object-center lg:h-full lg:w-full"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = '/placeholder-event.jpg';
                    }}
                    onLoad={(e) => {
                      const target = e.target as HTMLImageElement;
                      console.log('Image loaded successfully:', {
                        src: target.src,
                        currentSrc: target.currentSrc,
                        naturalWidth: target.naturalWidth,
                        naturalHeight: target.naturalHeight,
                        complete: target.complete
                      });
                    }}
                  />
                  {/* Debug info - only shown in development */}
                  {process.env.NODE_ENV === 'development' && event.image_uid && (
                    <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-1 truncate">
                      ID: {event.image_uid}
                    </div>
                  )}
                </div>
              </div>
              <div className="px-4 py-5 sm:p-6">
                <div className="flex justify-between items-start">
                  <h2 className="text-lg font-medium text-gray-900">{event.title}</h2>
                  {user && (
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          addToFavorites.mutate(event.$id);
                        }}
                        className={`relative text-red-500 hover:text-red-700 cursor-pointer transition-opacity ${
                          addToFavorites.isPending || isFetchingFavorites ? 'opacity-50' : 'opacity-100'
                        }`}
                        title={isEventInFavorites(event.$id) ? 'Remove from favorites' : 'Add to favorites'}
                        disabled={addToFavorites.isPending || isFetchingFavorites}
                      >
                        <svg
                          className={`h-5 w-5 transition-transform ${
                            addToFavorites.isPending ? 'animate-pulse' : ''
                          }`}
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 20 20"
                          fill={isEventInFavorites(event.$id) ? 'currentColor' : 'none'}
                          stroke="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </button>
                      {addToFavorites.isPending && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <p className="mt-2 text-sm text-gray-500 line-clamp-3">
                  {event.description}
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
                      d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {event.place}
                </div>
              </div>
              <div className="px-4 py-4 sm:px-6 bg-gray-50 text-right">
                <Link
                  href={`/events/${event.$id}`}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
