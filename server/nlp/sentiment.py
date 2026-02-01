#! /usr/bin/env nix-shell
#! nix-shell -i python3 -p python311 python311Packages.numpy python311Packages.nltk

import sys
import nltk
import numpy as np
import json
import re
import string
import argparse
import os
import pickle
from nltk.corpus import twitter_samples, stopwords
from nltk.stem import PorterStemmer
from nltk.tokenize import TweetTokenizer

# Constants
MODEL_FILE = os.path.join(os.path.dirname(__file__), "model.json")

def process_tweet(tweet):
    """Process tweet function.
    Input:
        tweet: a string containing a tweet
    Output:
        tweets_clean: a list of words containing the processed tweet
    """
    stemmer = PorterStemmer()
    stopwords_english = stopwords.words('english')
    # remove stock market tickers like $GE
    tweet = re.sub(r'\$\w*', '', tweet)
    # remove old style retweet text "RT"
    tweet = re.sub(r'^RT[\s]+', '', tweet)
    # remove hyperlinks
    tweet = re.sub(r'https?:\/\/.*[\r\n]*', '', tweet)
    # remove hashtags
    # only removing the hash # sign from the word
    tweet = re.sub(r'#', '', tweet)
    # tokenize tweets
    tokenizer = TweetTokenizer(preserve_case=False, strip_handles=True,
                               reduce_len=True)
    tweet_tokens = tokenizer.tokenize(tweet)

    tweets_clean = []
    for word in tweet_tokens:
        if (word not in stopwords_english and  # remove stopwords
                word not in string.punctuation):  # remove punctuation
            stem_word = stemmer.stem(word)  # stemming word
            tweets_clean.append(stem_word)

    return tweets_clean

def build_freqs(tweets, ys):
    """Build frequencies.
    Input:
        tweets: a list of tweets
        ys: an m x 1 array with the sentiment label of each tweet
            (either 0 or 1)
    Output:
        freqs: a dictionary mapping each (word, sentiment) pair to its
        frequency
    """
    # Convert np array to list + zip with tweets
    yslist = np.squeeze(ys).tolist()

    freqs = {}
    for y, tweet in zip(yslist, tweets):
        for word in process_tweet(tweet):
            pair = (word, y)
            if pair in freqs:
                freqs[pair] += 1
            else:
                freqs[pair] = 1
    return freqs

def extract_features(tweet, freqs):
    """
    Input: 
        tweet: a list of words for one tweet
        freqs: a dictionary corresponding to the frequencies of each tuple (word, label)
    Output: 
        x: a feature vector of dimension (1, 3)
    """
    word_l = process_tweet(tweet)
    x = np.zeros((1, 3)) 
    x[0,0] = 1 
    
    for word in word_l:
        x[0,1] += freqs.get((word, 1.0), 0)
        x[0,2] += freqs.get((word, 0.0), 0)
        
    return x

def sigmoid(z): 
    return 1 / (1 + np.exp(-z))

def gradient_descent(x, y, theta, alpha, num_iters):
    """
    Input:
        x: matrix of features which is (m,n+1)
        y: corresponding labels of the input matrix x, dimensions (m,1)
        theta: weight vector of dimension (n+1,1)
        alpha: learning rate
        num_iters: number of iterations you want to train your model for
    Output:
        J: the final cost
        theta: your final weight vector
    """
    m = x.shape[0]
    
    for i in range(0, num_iters):
        z = np.dot(x, theta)
        h = sigmoid(z)
        # Cost function (not strictly needed for prediction but good for debugging)
        # J = -1./m * (np.dot(y.T, np.log(h)) + np.dot((1-y).T, np.log(1-h)))
        theta = theta - (alpha/m) * np.dot(x.T, (h-y))
        
    return float(0), theta

def train():
    print("Downloading NLTK data...")
    nltk.download('twitter_samples', quiet=True)
    nltk.download('stopwords', quiet=True)

    print("Loading data...")
    all_positive_tweets = twitter_samples.strings('positive_tweets.json')
    all_negative_tweets = twitter_samples.strings('negative_tweets.json')

    # Prepare data
    tweets = all_positive_tweets + all_negative_tweets
    labels = np.append(np.ones((len(all_positive_tweets), 1)), np.zeros((len(all_negative_tweets), 1)), axis=0)

    print("Building frequencies...")
    freqs = build_freqs(tweets, labels)

    print("Extracting features...")
    X = np.zeros((len(tweets), 3))
    for i in range(len(tweets)):
        X[i, :] = extract_features(tweets[i], freqs)

    print("Training Logistic Regression...")
    J, theta = gradient_descent(X, labels, np.zeros((3, 1)), 1e-9, 1500)

    print("Saving model...")
    # Save freqs (keys need to be strings for JSON)
    freqs_serializable = {f"{k[0]}|{k[1]}": v for k, v in freqs.items()}
    
    model_data = {
        "theta": theta.tolist(),
        "freqs": freqs_serializable
    }
    
    with open(MODEL_FILE, 'w') as f:
        json.dump(model_data, f)
    
    print("Model saved to", MODEL_FILE)

def predict(text):
    if not os.path.exists(MODEL_FILE):
        print(json.dumps({"error": "Model not found"}))
        return

    # Load model
    with open(MODEL_FILE, 'r') as f:
        model_data = json.load(f)
    
    theta = np.array(model_data["theta"])
    # Reconstruct freqs with tuple keys
    freqs_raw = model_data["freqs"]
    freqs = {}
    for k, v in freqs_raw.items():
        word, label = k.rsplit('|', 1)
        freqs[(word, float(label))] = v

    # Predict
    x = extract_features(text, freqs)
    y_pred = sigmoid(np.dot(x, theta))
    
    prob = float(y_pred[0][0])
    sentiment = "Positive" if prob > 0.5 else "Negative"
    confidence = prob if sentiment == "Positive" else 1 - prob
    
    print(json.dumps({
        "sentiment": sentiment,
        "confidence": round(confidence * 100, 2)
    }))

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--train", action="store_true", help="Train the model")
    parser.add_argument("--predict", type=str, help="Predict sentiment for text")
    
    args = parser.parse_args()
    
    # NLTK data check (needed for both train and predict really, for stopwords/stemmer)
    try:
        stopwords.words('english')
    except LookupError:
        nltk.download('stopwords', quiet=True)
        nltk.download('punkt', quiet=True) # Tokenizer might need this

    if args.train:
        train()
    elif args.predict:
        predict(args.predict)
    else:
        print("Use --train or --predict")
