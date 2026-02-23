import React from 'react';

const FlightSkeleton: React.FC = () => {
  return (
    <div className="bg-white rounded-md shadow-sm border border-gray-200 p-4 animate-pulse">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
        {/* Flight Info Section */}
        <div className="flex-1 w-full md:w-auto">
          <div className="flex items-center gap-4 mb-4">
            <div className="h-8 w-8 bg-gray-200 rounded-md"></div>
            <div className="h-4 w-32 bg-gray-200 rounded"></div>
          </div>
          
          <div className="flex items-center justify-between sm:justify-start sm:gap-6">
             {/* Departure */}
             <div className="text-left sm:text-right w-auto sm:w-16">
               <div className="h-6 w-12 bg-gray-200 rounded mb-1 ml-auto"></div>
               <div className="h-3 w-8 bg-gray-200 rounded ml-auto"></div>
             </div>

             {/* Duration Line */}
             <div className="flex-1 flex flex-col items-center px-2 min-w-[80px] sm:min-w-[100px] max-w-[150px]">
                <div className="h-3 w-10 bg-gray-200 rounded mb-1"></div>
                <div className="w-full h-[1px] bg-gray-200 relative flex items-center justify-center">
                    <div className="absolute w-1.5 h-1.5 rounded-full bg-gray-300 left-0"></div>
                    <div className="absolute w-1.5 h-1.5 rounded-full bg-gray-300 right-0"></div>
                </div>
                <div className="h-3 w-12 bg-gray-200 rounded mt-1"></div>
             </div>

             {/* Arrival */}
             <div className="text-right w-auto sm:w-16">
               <div className="h-6 w-12 bg-gray-200 rounded mb-1"></div>
               <div className="h-3 w-8 bg-gray-200 rounded"></div>
             </div>
          </div>
        </div>

        {/* Price & Action Section */}
        <div className="flex flex-row md:flex-col items-center justify-between w-full md:w-auto md:border-l border-gray-100 md:pl-6 gap-4 border-t md:border-t-0 pt-4 md:pt-0 mt-2 md:mt-0">
           <div className="text-left md:text-right flex flex-col items-start md:items-end gap-1">
              <div className="h-3 w-8 bg-gray-200 rounded"></div>
              <div className="h-7 w-20 bg-gray-200 rounded"></div>
           </div>
           <div className="h-10 w-24 md:w-32 bg-gray-200 rounded-md"></div>
        </div>
      </div>
    </div>
  );
};

export default FlightSkeleton;