  "use client";

  import {  CalendarDays } from "lucide-react";
  import { Heading } from "@/app/(routes)/_components/heading";
  import useAuthState from "@/hooks/useAuthState";
  import { Spinner } from "@/components/spinner";
  import { Menu, Transition } from "@headlessui/react";
  import { DotsVerticalIcon } from "@heroicons/react/outline";
  import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/solid";
  import {
    add,
    eachDayOfInterval,
    endOfMonth,
    format,
    getDay,
    isEqual,
    isSameMonth,
    isToday,
    parse,

    startOfToday,
  } from "date-fns";
  import { Fragment, useState, useEffect } from "react";
  import { getFirestore, collection, getDocs } from "firebase/firestore"; //new  10-02-24

  //new  10-02-24
  interface Event {
    id: string;
    title: string;
    description: string;
    date: string;
    time?: string; 
  }
  //new  10-02-24

  function classNames(...classes: string[]) {
    return classes.filter(Boolean).join(" ");
  }

  const ParkingMapPage = () => {
    const { userData, loading } = useAuthState();

    if (loading) {
      return (
        <div className="flex items-center justify-center absolute inset-y-0 h-full w-full bg-background/80 z-50 md:pr-56">
          <Spinner size="lg" />
        </div>
      );
    }
    

    return (
      <>
        {!loading && userData !== null && (
          <div>
            <div className="flex items-center gap-x-3 mr-auto pl-4">
              <CalendarDays className="w-16 h-16 text-primary" />
              <div>
                <Heading
                  title="Calendar"
                  description="CIT-U's Event Calendar for School Year 2024-2025"
                />
              </div>
            </div>
            <CalendarComponent />
          </div>
        )}
      </>
    );
  };

  const CalendarComponent = () => {
    let today = startOfToday();
    let [selectedDay, setSelectedDay] = useState(today);
    let [currentMonth, setCurrentMonth] = useState(format(today, "MMM-yyyy"));
    let firstDayCurrentMonth = parse(currentMonth, "MMM-yyyy", new Date());
    
    // Alignment logic to place the first day of the month correctly
    let startDayOfWeek = getDay(firstDayCurrentMonth);
    
    let days = eachDayOfInterval({
      start: firstDayCurrentMonth,
      end: endOfMonth(firstDayCurrentMonth),
    });

//new  10-02-24
const [events, setEvents] = useState<Event[]>([]); 
const [loadingEvents, setLoadingEvents] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      const firestore = getFirestore();
      const eventCollection = collection(firestore, "event");
      const eventSnapshot = await getDocs(eventCollection);
      
      
      //new 10-02-24
      const eventList = eventSnapshot.docs.map(doc => {
        const data = doc.data() as Partial<Event>;
  
        
        return {
          id: doc.id, 
          title: data.title || "Untitled Event", 
          description: data.description || "No description available",
          date: data.date || "No date provided",
          time: data.time || "All day",
        };
      });

      
      setEvents(eventList); 
      setLoadingEvents(false);
    };
  
    fetchEvents();
  }, []);
  // new  10-02-24
    

    function previousMonth() {
      let firstDayNextMonth = add(firstDayCurrentMonth, { months: -1 });
      setCurrentMonth(format(firstDayNextMonth, "MMM-yyyy"));
    }

    function nextMonth() {
      let firstDayNextMonth = add(firstDayCurrentMonth, { months: 1 });
      setCurrentMonth(format(firstDayNextMonth, "MMM-yyyy"));
    }
    //new  10-02-24
    const filteredEvents = events.filter(
    (event) =>
       format(new Date(event.date), "yyyy-MM-dd") === format(selectedDay, "yyyy-MM-dd")
    )
    //new 10-02-24
    const hasEvent = (day: Date) => {
      return events.some(
        (event) =>
          format(new Date(event.date), "yyyy-MM-dd") === format(day, "yyyy-MM-dd")
      );
    };
    return (
      <div className="pt-16">
        <div className="max-w-full px-4 mx-auto sm:px-7 md:max-w-full md:px-6">
          <div className="md:grid md:grid-cols-2 md:divide-x md:divide-gray-200">
            <div className="md:pr-14">
              <div className="flex items-center">
                <h2 className="flex-auto font-semibold text:primary">
                  {format(firstDayCurrentMonth, "MMMM yyyy")}
                </h2>
                <button
                  type="button"
                  onClick={previousMonth}
                  className="-my-1.5 flex flex-none items-center justify-center p-1.5 text-gray-400 hover:text-gray-500"
                >
                  <span className="sr-only">Previous month</span>
                  <ChevronLeftIcon className="w-5 h-5" aria-hidden="true" />
                </button>
                <button
                  onClick={nextMonth}
                  type="button"
                  className="-my-1.5 -mr-1.5 ml-2 flex flex-none items-center justify-center p-1.5 text-gray-400 hover:text-gray-500"
                >
                  <span className="sr-only">Next month</span>
                  <ChevronRightIcon className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
              <div className="grid grid-cols-7 mt-10 text-xs leading-6 text-center text-gray-500">
                <div>S</div>
                <div>M</div>
                <div>T</div>
                <div>W</div>
                <div>T</div>
                <div>F</div>
                <div>S</div>
              </div>
              <div className="grid grid-cols-7 mt-2 text-base md:text-lg text">
                {[...Array(startDayOfWeek)].map((_, index) => (
                  <div key={index}></div>
                ))}
  
                {days.map((day, dayIdx) => (
                  <div key={day.toString()} className="py-5">
                    <button
                      type="button"
                      onClick={() => setSelectedDay(day)}
                      className={classNames(
                        isToday(day)
                          ? "bg-blue-500 text-white dark:bg-blue-700 dark:text-white"
                          : isSameMonth(day, firstDayCurrentMonth)
                          ? "text-gray-900 dark:text-gray-400"
                          : "text-gray-400 dark:text-gray-600",
                        isEqual(day, selectedDay)
                          ? "bg-blue-600 text-white dark:bg-blue-900 dark:text-white"
                          : "",
                          hasEvent(day) // new - red circle styling if the day has an event 10-09
                          ? "bg-red-500 text-white"
                          : "",
                        "mx-auto flex h-8 w-8 items-center justify-center rounded-full"
                      )}
                    >
                      <time dateTime={format(day, "yyyy-MM-dd")}>
                        {format(day, "d")}
                      </time>
                    </button>
                  </div>
                ))}
              </div>
            </div>
  
            <section className="mt-12 md:mt-0 md:pl-14">
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">
                Schedule for{" "}
                <time dateTime={format(selectedDay, "yyyy-MM-dd")}>
                  {format(selectedDay, "MMM dd, yyyy")}
                </time>
              </h2>
  
              
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                {format(selectedDay, "eeee, MMMM do, yyyy")}
              </p>
  
              {loadingEvents ? (
                <p>Loading events...</p>
              ) : filteredEvents.length > 0 ? (
                <ol className="mt-4 space-y-1 text-sm leading-6 text-gray-500">
                  {filteredEvents.map((event) => (
                    <li key={event.id} className="flex items-start space-x-4"> 
                      <div>
                        <p className="text-2xl font=regular mb-3 text-gray-900 dark:text-gray-100">
                          {event.title}
                        </p>
                        <p className="text-sm text-justify   text-gray-600 dark:text-gray-400">
                          {event.description} 
                        </p>
                        {event.time && (
                          <p className="text-xs text-gray-500">Time: {event.time}</p>
                        )}
                        <p className="text-xs text-gray-500">Event ID: {event.id}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <p>No events scheduled for this day.</p>
              )}
            </section>
          </div>
        </div>
      </div>
    );
  };
  

  function Meeting({ }) {
    return (
      <li className="flex items-center px-4 py-2 space-x-4 group rounded-xl focus-within:bg-gray-100 hover:bg-gray-100">
        <div className="flex-auto">
          <p className="text-gray-900 text-xl font-semibold"></p>
          <p className="mt-0.5">
          </p>
        </div>
        <Menu
          as="div"
          className="relative opacity-0 focus-within:opacity-100 group-hover:opacity-100"
        >
          <div>
            <Menu.Button className="-m-2 flex items-center rounded-full p-1.5 text-gray-500 hover:text-gray-600">
              <span className="sr-only">Open options</span>
              <DotsVerticalIcon className="w-6 h-6" aria-hidden="true" />
            </Menu.Button>
          </div>
          <Transition
            as={Fragment}
            enter="transition ease-out duration-100"
            enterFrom="transform opacity-0 scale-95"
            enterTo="transform opacity-100 scale-100"
            leave="transition ease-in duration-75"
            leaveFrom="transform opacity-100 scale-100"
            leaveTo="transform opacity-0 scale-95"
          >
            <Menu.Items className="absolute right-0 z-10 mt-2 origin-top-right bg-white rounded-md shadow-lg w-36 ring-1 ring-black ring-opacity-5 focus:outline-none">
              <div className="py-1">
                <Menu.Item>
                  {({ active }) => (
                    <a
                      href="#"
                      className={classNames(
                        active ? "bg-gray-100 text-gray-900" : "text-gray-700",
                        "block px-4 py-2 text-sm"
                      )}
                    >
                      Edit
                    </a>
                  )}
                </Menu.Item>
                <Menu.Item>
                  {({ active }) => (
                    <a
                      href="#"
                      className={classNames(
                        active ? "bg-gray-100 text-gray-900" : "text-gray-700",
                        "block px-4 py-2 text-sm"
                      )}
                    >
                      Cancel
                    </a>
                  )}
                </Menu.Item>
              </div>
            </Menu.Items>
          </Transition>
        </Menu>
      </li>
    );
  }

  export default ParkingMapPage;
