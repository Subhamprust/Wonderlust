const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const listingSchema = new Schema({
  title: {
    type: String,
    
  },
  description: String,
  image: {
    url:String,
    filename:String,
  },
  price: Number,
  location: String,
  country: String,
  reviews:[
    {
      type:Schema.Types.ObjectId,
      ref:"Review",
      default:[]
    }
  ],
  owner:{
    type:Schema.Types.ObjectId,
    ref:"User"
  },

});
listingSchema.post("findOneAndDelete",async(listing)=>{
const Review = require("./review.js");
await Review.deleteMany({_id:{$in:listing.reviews}});
});

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;